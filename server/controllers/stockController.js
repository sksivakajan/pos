const mongoose = require('mongoose');
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');
const PurchaseOrder = require('../models/PurchaseOrder');

const getMovements = async (req, res) => {
  try {
    const { type, product, page = 1, limit = 30 } = req.query;
    const query = {};

    if (type) query.type = type;
    if (product) query.product = product;

    const skip = (Number(page) - 1) * Number(limit);
    const [movements, total] = await Promise.all([
      StockMovement.find(query)
        .populate('product', 'name barcode')
        .populate('performedBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      StockMovement.countDocuments(query),
    ]);

    res.json({ movements, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const receiveStock = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { items, supplierId, note } = req.body;

    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);
      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      const previousStock = product.stock;
      product.stock += item.quantity;
      if (item.costPrice) product.costPrice = item.costPrice;
      await product.save({ session });

      await StockMovement.create(
        [{
          product: product._id,
          type: 'purchase',
          quantity: item.quantity,
          previousStock,
          newStock: product.stock,
          reference: note || 'GRN',
          note: note || 'Stock received',
          performedBy: req.user._id,
        }],
        { session }
      );
    }

    await session.commitTransaction();
    res.json({ message: 'Stock received successfully' });
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

const adjustStock = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { productId, quantity, note } = req.body;
    const product = await Product.findById(productId).session(session);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const previousStock = product.stock;
    product.stock = Math.max(0, product.stock + Number(quantity));
    await product.save({ session });

    await StockMovement.create(
      [{
        product: product._id,
        type: 'adjustment',
        quantity: Number(quantity),
        previousStock,
        newStock: product.stock,
        reference: 'ADJ',
        note: note || 'Manual adjustment',
        performedBy: req.user._id,
      }],
      { session }
    );

    await session.commitTransaction();
    res.json({ product, message: 'Stock adjusted' });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

const getPurchaseOrders = async (req, res) => {
  try {
    const orders = await PurchaseOrder.find()
      .populate('supplier', 'name')
      .populate('orderedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createPurchaseOrder = async (req, res) => {
  try {
    const { supplier, items, notes } = req.body;
    const poNumber = `PO-${Date.now()}`;

    const poItems = items.map((item) => ({
      product: item.productId,
      name: item.name,
      quantity: item.quantity,
      costPrice: item.costPrice,
      total: item.quantity * item.costPrice,
    }));

    const totalAmount = poItems.reduce((sum, item) => sum + item.total, 0);

    const order = await PurchaseOrder.create({
      poNumber,
      supplier,
      items: poItems,
      totalAmount,
      orderedBy: req.user._id,
      notes,
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const receivePurchaseOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const order = await PurchaseOrder.findById(req.params.id).session(session);
    if (!order) {
      return res.status(404).json({ message: 'Purchase order not found' });
    }

    for (const item of order.items) {
      const product = await Product.findById(item.product).session(session);
      if (product) {
        const previousStock = product.stock;
        product.stock += item.quantity;
        product.costPrice = item.costPrice;
        await product.save({ session });

        await StockMovement.create(
          [{
            product: product._id,
            type: 'purchase',
            quantity: item.quantity,
            previousStock,
            newStock: product.stock,
            reference: order.poNumber,
            note: 'PO received',
            performedBy: req.user._id,
          }],
          { session }
        );
      }
    }

    order.status = 'received';
    order.receivedBy = req.user._id;
    order.receivedAt = new Date();
    await order.save({ session });

    await session.commitTransaction();
    res.json(order);
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

module.exports = {
  getMovements,
  receiveStock,
  adjustStock,
  getPurchaseOrders,
  createPurchaseOrder,
  receivePurchaseOrder,
};
