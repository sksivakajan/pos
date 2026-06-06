const mongoose = require('mongoose');
const Sale = require('../models/Sale');
const Shift = require('../models/Shift');
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');
const Settings = require('../models/Settings');
const generateReceiptNumber = require('../utils/generateReceiptNumber');
const { generatePayHereHash, verifyPayHereHash, formatPayHereAmount } = require('../utils/payhereHash');
const { buildCheckoutFormFields, getCheckoutAction } = require('../utils/payhereForm');
const { createPayHereCheckoutSession } = require('../utils/payhereCheckout');
const { getCachedGatewayStatus } = require('../utils/payhereGatewayStatus');
const { calculateSaleTotals } = require('./saleController');
const { sendCustomerReceipt } = require('../utils/sendWhatsApp');

const finalizePayHereSale = async (sale) => {
  if (sale.paymentStatus === 'paid') return sale;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    sale.paymentStatus = 'paid';
    await sale.save({ session });

    for (const item of sale.items) {
      const product = await Product.findById(item.product).session(session);
      if (product) {
        const previousStock = product.stock;
        product.stock -= item.quantity;
        await product.save({ session });

        await StockMovement.create(
          [{
            product: product._id,
            type: 'sale',
            quantity: -item.quantity,
            previousStock,
            newStock: product.stock,
            reference: sale.receiptNumber,
            note: 'PayHere sale',
            performedBy: sale.cashier,
          }],
          { session }
        );
      }
    }

    const shift = await Shift.findById(sale.shift).session(session);
    if (shift) {
      shift.totalSales += sale.totalAmount;
      shift.totalTransactions += 1;
      shift.payhereSales += sale.totalAmount;
      await shift.save({ session });
    }

    await session.commitTransaction();
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }

  const settings = await Settings.findOne();
  const completedSale = await Sale.findById(sale._id).populate('customer', 'name phone');
  if (completedSale?.customer?.phone) {
    sendCustomerReceipt(completedSale.customer.phone, {
      shopName: settings?.shopName || 'ShopLK Supermarket',
      receiptNumber: completedSale.receiptNumber,
      date: new Date().toLocaleString('en-LK'),
      itemCount: completedSale.items.length,
      total: completedSale.totalAmount,
      method: 'payhere',
    });
  }

  return sale;
};

const buildPaymentParamsFromSale = async (sale, req) => {
  const settings = await Settings.findOne();
  const merchantId = String(process.env.PAYHERE_MERCHANT_ID).trim();
  const merchantSecret = String(process.env.PAYHERE_MERCHANT_SECRET).trim();
  return buildCheckoutFormFields({
    merchantId,
    merchantSecret,
    orderId: sale.payhereOrderId,
    amount: sale.totalAmount,
    items: sale.items.map((item) => item.name).join(', '),
    settings,
  });
};

const initiatePayment = async (req, res) => {
  try {
    const { items, customerId, discountType, discountValue, couponCode, loyaltyRedeem } = req.body;

    const shift = await Shift.findOne({ cashier: req.user._id, status: 'open' });
    if (!shift) {
      return res.status(400).json({ message: 'No open shift' });
    }

    const totals = await calculateSaleTotals(
      items,
      discountType,
      discountValue,
      couponCode,
      customerId,
      loyaltyRedeem
    );

    const receiptNumber = await generateReceiptNumber();
    const merchantId = String(process.env.PAYHERE_MERCHANT_ID).trim();
    const merchantSecret = String(process.env.PAYHERE_MERCHANT_SECRET).trim();
    const settings = await Settings.findOne();
    const itemNames = totals.saleItems.map((i) => i.name).join(', ');

    const sale = await Sale.create({
      receiptNumber,
      cashier: req.user._id,
      customer: customerId || undefined,
      shift: shift._id,
      items: totals.saleItems,
      subtotal: totals.subtotal,
      discountType,
      discountValue,
      discountAmount: totals.discountAmount,
      coupon: totals.coupon?._id,
      couponDiscount: totals.couponDiscount,
      tax: totals.tax,
      totalAmount: totals.totalAmount,
      paymentMethod: 'payhere',
      paymentStatus: 'pending',
      status: 'completed',
    });

    const orderId = sale._id.toString();
    sale.payhereOrderId = orderId;
    await sale.save();

    const checkoutForm = buildCheckoutFormFields({
      merchantId,
      merchantSecret,
      orderId,
      amount: totals.totalAmount,
      items: itemNames,
      settings,
    });

    res.json({
      ...checkoutForm,
      checkoutAction: getCheckoutAction(),
      saleId: sale._id,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getGatewayStatus = async (req, res) => {
  try {
    const status = await getCachedGatewayStatus();
    res.json(status);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const startCheckout = async (req, res) => {
  try {
    const sale = await Sale.findOne({
      payhereOrderId: req.params.orderId,
      cashier: req.user._id,
      paymentStatus: 'pending',
      paymentMethod: 'payhere',
    });

    if (!sale) {
      return res.status(404).json({ message: 'Payment session not found or already completed' });
    }

    const paymentParams = await buildPaymentParamsFromSale(sale, req);
    const checkoutSession = await createPayHereCheckoutSession(paymentParams);

    res.json({
      order_id: sale.payhereOrderId,
      checkoutUrl: checkoutSession.url,
      saleId: sale._id,
    });
  } catch (error) {
    const status = error.rateLimited ? 429 : 502;
    res.status(status).json({ message: error.message || 'PayHere checkout failed' });
  }
};

const payhereNotify = async (req, res) => {
  try {
    const {
      merchant_id,
      order_id,
      payhere_amount,
      payhere_currency,
      status_code,
      md5sig,
    } = req.body;

    const isValid = verifyPayHereHash(
      merchant_id,
      order_id,
      payhere_amount,
      payhere_currency,
      status_code,
      process.env.PAYHERE_MERCHANT_SECRET,
      md5sig
    );

    if (!isValid) {
      return res.status(400).send('Invalid hash');
    }

    const sale = await Sale.findOne({ payhereOrderId: order_id });
    if (!sale) {
      return res.status(404).send('Sale not found');
    }

    if (status_code === '2') {
      try {
        await finalizePayHereSale(sale);
      } catch (err) {
        console.error('PayHere notify transaction error:', err.message);
      }
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('PayHere notify error:', error.message);
    res.status(500).send('Error');
  }
};

const verifyPayment = async (req, res) => {
  try {
    const sale = await Sale.findOne({ payhereOrderId: req.params.orderId });
    if (!sale) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    res.json({ paymentStatus: sale.paymentStatus, sale });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Local sandbox fallback when PayHere cannot reach localhost notify_url
const confirmSandboxPayment = async (req, res) => {
  try {
    if (process.env.PAYHERE_SANDBOX !== 'true') {
      return res.status(403).json({ message: 'Sandbox confirmation only' });
    }

    const sale = await Sale.findOne({ payhereOrderId: req.params.orderId });
    if (!sale) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    if (sale.paymentStatus === 'pending') {
      await finalizePayHereSale(sale);
    }

    const updated = await Sale.findById(sale._id)
      .populate('cashier', 'name email')
      .populate('customer', 'name phone email');

    res.json({ paymentStatus: 'paid', sale: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  initiatePayment,
  getGatewayStatus,
  startCheckout,
  payhereNotify,
  verifyPayment,
  confirmSandboxPayment,
};
