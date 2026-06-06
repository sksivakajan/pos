const Shift = require('../models/Shift');
const Sale = require('../models/Sale');
const { sendShiftReport } = require('../utils/sendWhatsApp');

const openShift = async (req, res) => {
  try {
    const existing = await Shift.findOne({ cashier: req.user._id, status: 'open' });
    if (existing) {
      return res.status(400).json({ message: 'You already have an open shift', shift: existing });
    }

    const { openingCash } = req.body;
    const shift = await Shift.create({
      cashier: req.user._id,
      openingCash: Number(openingCash) || 0,
    });

    res.status(201).json(shift);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCurrentShift = async (req, res) => {
  try {
    const shift = await Shift.findOne({ cashier: req.user._id, status: 'open' });
    res.json(shift);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const closeShift = async (req, res) => {
  try {
    const shift = await Shift.findOne({ cashier: req.user._id, status: 'open' });
    if (!shift) {
      return res.status(404).json({ message: 'No open shift found' });
    }

    const { closingCash } = req.body;
    const cashIns = shift.cashIns.reduce((sum, c) => sum + c.amount, 0);
    const cashOuts = shift.cashOuts.reduce((sum, c) => sum + c.amount, 0);
    const expectedCash = shift.openingCash + shift.cashSales + cashIns - cashOuts;

    shift.closingCash = Number(closingCash);
    shift.expectedCash = expectedCash;
    shift.discrepancy = Number(closingCash) - expectedCash;
    shift.closedAt = new Date();
    shift.status = 'closed';
    await shift.save();

    const cashier = await require('../models/User').findById(shift.cashier);
    sendShiftReport({
      cashier: cashier?.name || 'Unknown',
      totalSales: shift.totalSales,
      transactions: shift.totalTransactions,
      cashSales: shift.cashSales,
      cardSales: shift.cardSales,
      payhereSales: shift.payhereSales,
      discrepancy: shift.discrepancy,
    });

    res.json(shift);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const cashIn = async (req, res) => {
  try {
    const shift = await Shift.findOne({ cashier: req.user._id, status: 'open' });
    if (!shift) {
      return res.status(404).json({ message: 'No open shift' });
    }

    const { amount, note } = req.body;
    shift.cashIns.push({ amount: Number(amount), note });
    await shift.save();
    res.json(shift);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const cashOut = async (req, res) => {
  try {
    const shift = await Shift.findOne({ cashier: req.user._id, status: 'open' });
    if (!shift) {
      return res.status(404).json({ message: 'No open shift' });
    }

    const { amount, note } = req.body;
    shift.cashOuts.push({ amount: Number(amount), note });
    await shift.save();
    res.json(shift);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getShifts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [shifts, total] = await Promise.all([
      Shift.find()
        .populate('cashier', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Shift.countDocuments(),
    ]);

    res.json({ shifts, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getShift = async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id).populate('cashier', 'name email');
    if (!shift) {
      return res.status(404).json({ message: 'Shift not found' });
    }

    const sales = await Sale.find({ shift: shift._id, status: 'completed' })
      .populate('customer', 'name')
      .sort({ createdAt: -1 });

    res.json({ shift, sales });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  openShift,
  getCurrentShift,
  closeShift,
  cashIn,
  cashOut,
  getShifts,
  getShift,
};
