const mongoose = require('mongoose');
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Coupon = require('../models/Coupon');
const Shift = require('../models/Shift');
const StockMovement = require('../models/StockMovement');
const Settings = require('../models/Settings');
const generateReceiptNumber = require('../utils/generateReceiptNumber');
const { checkLowStock } = require('./productController');
const { sendCustomerReceipt } = require('../utils/sendWhatsApp');

const notifyCustomerReceipt = (customer, saleData) => {
  if (!customer?.phone) return;
  sendCustomerReceipt(customer.phone, saleData);
};

const getSettings = async () => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({});
  }
  return settings;
};

const calculateSaleTotals = async (items, discountType, discountValue, couponCode, customerId, loyaltyRedeem) => {
  const settings = await getSettings();
  let subtotal = 0;
  let itemDiscountTotal = 0;

  const saleItems = [];
  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) throw new Error(`Product not found: ${item.productId}`);
    if (product.stock < item.quantity) {
      throw new Error(`Insufficient stock for ${product.name}. Available: ${product.stock}`);
    }

    const lineSubtotal = product.price * item.quantity;
    const itemDiscount = item.itemDiscount || 0;
    itemDiscountTotal += itemDiscount;

    saleItems.push({
      product: product._id,
      name: product.name,
      barcode: product.barcode,
      price: product.price,
      costPrice: product.costPrice,
      quantity: item.quantity,
      unit: product.unit,
      itemDiscount,
      subtotal: lineSubtotal - itemDiscount,
    });

    subtotal += lineSubtotal;
  }

  let discountAmount = 0;
  if (discountType === 'percentage') {
    discountAmount = (subtotal * discountValue) / 100;
  } else if (discountType === 'fixed') {
    discountAmount = discountValue;
  }

  let couponDiscount = 0;
  let coupon = null;
  if (couponCode) {
    coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (coupon && coupon.expiryDate >= new Date() && coupon.usedCount < coupon.maxUses) {
      const afterDiscount = subtotal - itemDiscountTotal - discountAmount;
      if (afterDiscount >= coupon.minOrderAmount) {
        if (coupon.discountType === 'percentage') {
          couponDiscount = (afterDiscount * coupon.discountValue) / 100;
        } else {
          couponDiscount = coupon.discountValue;
        }
      }
    }
  }

  let tierDiscount = 0;
  let birthdayDiscount = 0;
  let customer = null;
  if (customerId) {
    customer = await Customer.findById(customerId);
    if (customer) {
      const tierRates = settings.tierDiscounts || { silver: 5, gold: 10, vip: 15 };
      const tierRate = tierRates[customer.tier] || 0;
      if (tierRate > 0) {
        tierDiscount = ((subtotal - itemDiscountTotal) * tierRate) / 100;
      }

      if (customer.birthday) {
        const now = new Date();
        const bday = new Date(customer.birthday);
        if (now.getMonth() === bday.getMonth()) {
          birthdayDiscount = ((subtotal - itemDiscountTotal) * settings.birthdayDiscountPercent) / 100;
        }
      }
    }
  }

  let loyaltyDiscount = 0;
  let loyaltyPointsRedeemed = 0;
  if (loyaltyRedeem && customer && loyaltyRedeem > 0) {
    const maxRedeem = Math.min(loyaltyRedeem, customer.loyaltyPoints);
    loyaltyPointsRedeemed = maxRedeem;
    loyaltyDiscount = (maxRedeem / 100) * settings.pointsValuePerHundred;
  }

  const taxableAmount = subtotal - itemDiscountTotal - discountAmount - couponDiscount - tierDiscount - birthdayDiscount - loyaltyDiscount;
  const tax = (taxableAmount * settings.taxPercentage) / 100;
  const totalAmount = taxableAmount + tax;

  const loyaltyPointsEarned = Math.floor(totalAmount / 100) * settings.loyaltyPointsPerHundred;

  return {
    saleItems,
    subtotal,
    discountAmount,
    couponDiscount,
    coupon,
    tierDiscount,
    birthdayDiscount,
    loyaltyDiscount,
    loyaltyPointsRedeemed,
    loyaltyPointsEarned,
    tax,
    totalAmount,
    customer,
    settings,
  };
};

const createSale = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      items,
      customerId,
      discountType = 'none',
      discountValue = 0,
      couponCode,
      paymentMethod,
      splitPayments,
      cashReceived = 0,
      loyaltyRedeem = 0,
      note,
      payhereOrderId,
    } = req.body;

    const shift = await Shift.findOne({ cashier: req.user._id, status: 'open' });
    if (!shift) {
      return res.status(400).json({ message: 'No open shift. Please open a shift first.' });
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
    const changeGiven = paymentMethod === 'cash' ? Math.max(0, cashReceived - totals.totalAmount) : 0;

    const sale = new Sale({
      receiptNumber,
      cashier: req.user._id,
      customer: customerId || undefined,
      shift: shift._id,
      items: totals.saleItems,
      subtotal: totals.subtotal,
      discountType,
      discountValue,
      discountAmount: totals.discountAmount + totals.tierDiscount + totals.birthdayDiscount,
      coupon: totals.coupon?._id,
      couponDiscount: totals.couponDiscount,
      tax: totals.tax,
      totalAmount: totals.totalAmount,
      paymentMethod,
      splitPayments: splitPayments || [],
      cashReceived,
      changeGiven,
      paymentStatus: paymentMethod === 'payhere' && !payhereOrderId ? 'pending' : 'paid',
      payhereOrderId,
      loyaltyPointsEarned: totals.loyaltyPointsEarned,
      loyaltyPointsRedeemed: totals.loyaltyPointsRedeemed,
      status: 'completed',
      note,
    });

    await sale.save({ session });

    for (const item of totals.saleItems) {
      const product = await Product.findById(item.product).session(session);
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
          reference: receiptNumber,
          note: 'Sale',
          performedBy: req.user._id,
        }],
        { session }
      );

      if (product.stock <= product.lowStockThreshold) {
        checkLowStock(product);
      }
    }

    if (totals.coupon) {
      totals.coupon.usedCount += 1;
      await totals.coupon.save({ session });
    }

    if (totals.customer) {
      totals.customer.loyaltyPoints = totals.customer.loyaltyPoints - totals.loyaltyPointsRedeemed + totals.loyaltyPointsEarned;
      totals.customer.totalSpent += totals.totalAmount;
      totals.customer.visitCount += 1;
      if (paymentMethod === 'store_credit') {
        totals.customer.storeCredit = Math.max(0, totals.customer.storeCredit - totals.totalAmount);
      }
      totals.customer.updateTier();
      await totals.customer.save({ session });
    }

    shift.totalSales += totals.totalAmount;
    shift.totalTransactions += 1;
    if (paymentMethod === 'cash') shift.cashSales += totals.totalAmount;
    else if (paymentMethod === 'card') shift.cardSales += totals.totalAmount;
    else if (paymentMethod === 'payhere') shift.payhereSales += totals.totalAmount;
    else if (paymentMethod === 'split' && splitPayments) {
      splitPayments.forEach((sp) => {
        if (sp.method === 'cash') shift.cashSales += sp.amount;
        else if (sp.method === 'card') shift.cardSales += sp.amount;
        else if (sp.method === 'payhere') shift.payhereSales += sp.amount;
      });
    }
    await shift.save({ session });

    await session.commitTransaction();

    if (totals.customer?.phone) {
      notifyCustomerReceipt(totals.customer, {
        shopName: totals.settings.shopName,
        receiptNumber,
        date: new Date().toLocaleString('en-LK'),
        itemCount: totals.saleItems.length,
        total: totals.totalAmount,
        method: paymentMethod,
      });
    }

    const populatedSale = await Sale.findById(sale._id)
      .populate('cashier', 'name')
      .populate('customer', 'name phone loyaltyPoints')
      .populate('items.product', 'name barcode');

    res.status(201).json({ sale: populatedSale, settings: totals.settings });
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

const getSales = async (req, res) => {
  try {
    const { date, cashier, status, page = 1, limit = 20 } = req.query;
    const query = {};

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: start, $lte: end };
    }
    if (cashier) query.cashier = cashier;
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [sales, total] = await Promise.all([
      Sale.find(query)
        .populate('cashier', 'name')
        .populate('customer', 'name phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Sale.countDocuments(query),
    ]);

    res.json({ sales, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMySales = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sales = await Sale.find({
      cashier: req.user._id,
      createdAt: { $gte: today },
      status: 'completed',
    }).sort({ createdAt: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('cashier', 'name email')
      .populate('customer', 'name phone email loyaltyPoints')
      .populate('items.product', 'name barcode images')
      .populate('coupon', 'code discountType discountValue');
    if (!sale) {
      return res.status(404).json({ message: 'Sale not found' });
    }
    res.json(sale);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const voidSale = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const sale = await Sale.findById(req.params.id).session(session);
    if (!sale) {
      return res.status(404).json({ message: 'Sale not found' });
    }
    if (sale.status === 'void') {
      return res.status(400).json({ message: 'Sale already voided' });
    }

    for (const item of sale.items) {
      const product = await Product.findById(item.product).session(session);
      if (product) {
        const previousStock = product.stock;
        product.stock += item.quantity;
        await product.save({ session });

        await StockMovement.create(
          [{
            product: product._id,
            type: 'return',
            quantity: item.quantity,
            previousStock,
            newStock: product.stock,
            reference: sale.receiptNumber,
            note: 'Sale voided',
            performedBy: req.user._id,
          }],
          { session }
        );
      }
    }

    sale.status = 'void';
    await sale.save({ session });

    const shift = await Shift.findById(sale.shift).session(session);
    if (shift) {
      shift.totalSales -= sale.totalAmount;
      shift.totalTransactions -= 1;
      if (sale.paymentMethod === 'cash') shift.cashSales -= sale.totalAmount;
      else if (sale.paymentMethod === 'card') shift.cardSales -= sale.totalAmount;
      else if (sale.paymentMethod === 'payhere') shift.payhereSales -= sale.totalAmount;
      await shift.save({ session });
    }

    await session.commitTransaction();
    res.json({ message: 'Sale voided', sale });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

const refundSale = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const sale = await Sale.findById(req.params.id).session(session);
    if (!sale) {
      return res.status(404).json({ message: 'Sale not found' });
    }

    for (const item of sale.items) {
      const product = await Product.findById(item.product).session(session);
      if (product) {
        const previousStock = product.stock;
        product.stock += item.quantity;
        await product.save({ session });

        await StockMovement.create(
          [{
            product: product._id,
            type: 'return',
            quantity: item.quantity,
            previousStock,
            newStock: product.stock,
            reference: sale.receiptNumber,
            note: 'Refund',
            performedBy: req.user._id,
          }],
          { session }
        );
      }
    }

    sale.status = 'refunded';
    sale.paymentStatus = 'refunded';
    await sale.save({ session });

    await session.commitTransaction();
    res.json({ message: 'Sale refunded', sale });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

const holdSale = async (req, res) => {
  try {
    const shift = await Shift.findOne({ cashier: req.user._id, status: 'open' });
    if (!shift) {
      return res.status(400).json({ message: 'No open shift' });
    }

    const { items, customerId, discountType, discountValue, couponCode, note } = req.body;
    const totals = await calculateSaleTotals(items, discountType, discountValue, couponCode, customerId, 0);
    const receiptNumber = await generateReceiptNumber();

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
      paymentMethod: 'cash',
      status: 'held',
      note,
    });

    const populated = await Sale.findById(sale._id)
      .populate('customer', 'name phone')
      .populate('items.product', 'name');

    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getHeldSales = async (req, res) => {
  try {
    const sales = await Sale.find({
      cashier: req.user._id,
      status: 'held',
    })
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteHeldSale = async (req, res) => {
  try {
    const sale = await Sale.findOne({
      _id: req.params.id,
      cashier: req.user._id,
      status: 'held',
    });
    if (!sale) {
      return res.status(404).json({ message: 'Held sale not found' });
    }
    await sale.deleteOne();
    res.json({ message: 'Held sale deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createSale,
  getSales,
  getMySales,
  getSale,
  voidSale,
  refundSale,
  holdSale,
  getHeldSales,
  deleteHeldSale,
  calculateSaleTotals,
};
