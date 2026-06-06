const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Shift = require('../models/Shift');
const User = require('../models/User');
const Settings = require('../models/Settings');
const sendEmail = require('../utils/sendEmail');
const { sendDailySummary, getSandboxJoinedPhones } = require('../utils/sendWhatsApp');
const { normalizePhoneE164 } = require('../utils/phoneFormat');

const getDateRange = (startDate, endDate) => {
  const start = startDate ? new Date(startDate) : new Date();
  start.setHours(0, 0, 0, 0);
  const end = endDate ? new Date(endDate) : new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

const getDashboard = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todaySales = await Sale.find({
      createdAt: { $gte: today, $lt: tomorrow },
      status: 'completed',
    });

    const totalSales = todaySales.reduce((sum, s) => sum + s.totalAmount, 0);
    const transactionCount = todaySales.length;
    const itemsSold = todaySales.reduce(
      (sum, s) => sum + s.items.reduce((is, i) => is + i.quantity, 0),
      0
    );

    const activeShifts = await Shift.countDocuments({ status: 'open' });

    const productSales = {};
    todaySales.forEach((sale) => {
      sale.items.forEach((item) => {
        const key = item.name;
        productSales[key] = (productSales[key] || 0) + item.quantity;
      });
    });

    const topProducts = Object.entries(productSales)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, quantity]) => ({ name, quantity }));

    const hourlyBreakdown = Array(24).fill(0);
    todaySales.forEach((sale) => {
      const hour = new Date(sale.createdAt).getHours();
      hourlyBreakdown[hour] += sale.totalAmount;
    });

    const last30Days = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const daySales = await Sale.find({
        createdAt: { $gte: date, $lt: nextDate },
        status: 'completed',
      });

      last30Days.push({
        date: date.toISOString().slice(0, 10),
        total: daySales.reduce((sum, s) => sum + s.totalAmount, 0),
        count: daySales.length,
      });
    }

    const paymentBreakdown = { cash: 0, card: 0, payhere: 0, other: 0 };
    todaySales.forEach((sale) => {
      if (paymentBreakdown[sale.paymentMethod] !== undefined) {
        paymentBreakdown[sale.paymentMethod] += sale.totalAmount;
      } else {
        paymentBreakdown.other += sale.totalAmount;
      }
    });

    res.json({
      totalSales,
      transactionCount,
      itemsSold,
      activeShifts,
      topProducts,
      hourlyBreakdown,
      last30Days,
      paymentBreakdown,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const { start, end } = getDateRange(startDate, endDate);

    const sales = await Sale.find({
      createdAt: { $gte: start, $lte: end },
      status: 'completed',
    })
      .populate('cashier', 'name')
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 });

    const summary = {
      totalSales: sales.reduce((sum, s) => sum + s.totalAmount, 0),
      totalTransactions: sales.length,
      cashSales: sales.filter((s) => s.paymentMethod === 'cash').reduce((sum, s) => sum + s.totalAmount, 0),
      cardSales: sales.filter((s) => s.paymentMethod === 'card').reduce((sum, s) => sum + s.totalAmount, 0),
      payhereSales: sales.filter((s) => s.paymentMethod === 'payhere').reduce((sum, s) => sum + s.totalAmount, 0),
    };

    res.json({ sales, summary });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProductReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const { start, end } = getDateRange(startDate, endDate);

    const sales = await Sale.find({
      createdAt: { $gte: start, $lte: end },
      status: 'completed',
    });

    const productStats = {};
    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        const key = item.name;
        if (!productStats[key]) {
          productStats[key] = { name: key, quantity: 0, revenue: 0, cost: 0 };
        }
        productStats[key].quantity += item.quantity;
        productStats[key].revenue += item.subtotal;
        productStats[key].cost += item.costPrice * item.quantity;
      });
    });

    const products = Object.values(productStats)
      .map((p) => ({ ...p, profit: p.revenue - p.cost }))
      .sort((a, b) => b.revenue - a.revenue);

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStockReport = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true }).populate('category', 'name');
    const report = products.map((p) => ({
      name: p.name,
      barcode: p.barcode,
      category: p.category?.name,
      stock: p.stock,
      unit: p.unit,
      costPrice: p.costPrice,
      price: p.price,
      stockValue: p.stock * p.costPrice,
      retailValue: p.stock * p.price,
    }));

    const totalStockValue = report.reduce((sum, p) => sum + p.stockValue, 0);
    const totalRetailValue = report.reduce((sum, p) => sum + p.retailValue, 0);

    res.json({ products: report, totalStockValue, totalRetailValue });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCashierReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const { start, end } = getDateRange(startDate, endDate);

    const sales = await Sale.find({
      createdAt: { $gte: start, $lte: end },
      status: 'completed',
    }).populate('cashier', 'name email');

    const cashierStats = {};
    sales.forEach((sale) => {
      const id = sale.cashier?._id?.toString() || 'unknown';
      if (!cashierStats[id]) {
        cashierStats[id] = {
          name: sale.cashier?.name || 'Unknown',
          transactions: 0,
          totalSales: 0,
        };
      }
      cashierStats[id].transactions += 1;
      cashierStats[id].totalSales += sale.totalAmount;
    });

    res.json(Object.values(cashierStats).sort((a, b) => b.totalSales - a.totalSales));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getShiftReport = async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id).populate('cashier', 'name email');
    if (!shift) {
      return res.status(404).json({ message: 'Shift not found' });
    }

    const sales = await Sale.find({ shift: shift._id, status: 'completed' });
    res.json({ shift, sales });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const sendDailySummaryReport = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const sales = await Sale.find({
      createdAt: { $gte: today, $lt: tomorrow },
      status: 'completed',
    });

    const totalSales = sales.reduce((sum, s) => sum + s.totalAmount, 0);
    const cashSales = sales.filter((s) => s.paymentMethod === 'cash').reduce((sum, s) => sum + s.totalAmount, 0);
    const cardSales = sales.filter((s) => s.paymentMethod === 'card').reduce((sum, s) => sum + s.totalAmount, 0);

    const productSales = {};
    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        productSales[item.name] = (productSales[item.name] || 0) + item.quantity;
      });
    });
    const topProduct = Object.entries(productSales).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    const lowStockCount = await Product.countDocuments({
      isActive: true,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
    });

    const settings = await Settings.findOne();
    const date = today.toISOString().slice(0, 10);

    const whatsappResult = await sendDailySummary({
      date,
      totalSales,
      count: sales.length,
      cashSales,
      cardSales,
      topProduct,
      lowStockCount,
    });

    let emailResult = { ok: false, error: 'No owner email configured' };
    if (settings?.ownerEmail || process.env.OWNER_EMAIL) {
      emailResult = await sendEmail({
        to: settings?.ownerEmail || process.env.OWNER_EMAIL,
        subject: `Daily Sales Report - ${date}`,
        html: `<h2>Daily Sales Report</h2>
          <p>Date: ${date}</p>
          <p>Total Sales: LKR ${totalSales.toFixed(2)}</p>
          <p>Transactions: ${sales.length}</p>
          <p>Cash: LKR ${cashSales.toFixed(2)}</p>
          <p>Card: LKR ${cardSales.toFixed(2)}</p>
          <p>Top Product: ${topProduct}</p>
          <p>Low Stock Items: ${lowStockCount}</p>`,
      });
    }

    res.json({
      message: 'Daily summary processed',
      totalSales,
      count: sales.length,
      delivery: {
        whatsapp: whatsappResult,
        email: emailResult,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getWhatsAppSandboxStatus = async (req, res) => {
  try {
    const settings = await Settings.findOne();
    const configured = settings?.ownerWhatsApp || process.env.OWNER_WHATSAPP || '';
    const configuredNormalized = normalizePhoneE164(String(configured).replace(/^whatsapp:/i, ''));
    const joinedPhones = await getSandboxJoinedPhones();
    const joinedNormalized = joinedPhones.map((p) => normalizePhoneE164(p));
    const matches = configuredNormalized && joinedNormalized.includes(configuredNormalized);

    res.json({
      configuredPhone: configuredNormalized || null,
      joinedPhones: joinedNormalized,
      ready: matches && joinedNormalized.length > 0,
      hint: !matches && joinedNormalized.length > 0
        ? `Update Owner WhatsApp to ${joinedNormalized[0]} — that is the phone that joined the Twilio sandbox.`
        : joinedNormalized.length === 0
          ? 'No phone has joined the sandbox yet. Send join <code> to +1 415 523 8886 on WhatsApp.'
          : null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateSettings = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.ownerWhatsApp) {
      const normalized = normalizePhoneE164(
        String(updates.ownerWhatsApp).replace(/^whatsapp:/i, '')
      );
      updates.ownerWhatsApp = normalized || updates.ownerWhatsApp;
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create(updates);
    } else {
      Object.assign(settings, updates);
      await settings.save();
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboard,
  getSalesReport,
  getProductReport,
  getStockReport,
  getCashierReport,
  getShiftReport,
  sendDailySummaryReport,
  getWhatsAppSandboxStatus,
  getSettings,
  updateSettings,
};
