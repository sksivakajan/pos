const cron = require('node-cron');
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Settings = require('../models/Settings');
const sendEmail = require('../utils/sendEmail');
const { sendDailySummary } = require('../utils/sendWhatsApp');

const runDailyReport = async () => {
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

    await sendDailySummary({
      date,
      totalSales,
      count: sales.length,
      cashSales,
      cardSales,
      topProduct,
      lowStockCount,
    });

    const ownerEmail = settings?.ownerEmail || process.env.OWNER_EMAIL;
    if (ownerEmail && ownerEmail !== 'yourname@gmail.com') {
      await sendEmail({
        to: ownerEmail,
        subject: `Daily Sales Report - ${date}`,
        html: `<h2>Daily Sales Report - ShopLK POS</h2>
          <p>Date: ${date}</p>
          <p>Total Sales: LKR ${totalSales.toFixed(2)}</p>
          <p>Transactions: ${sales.length}</p>
          <p>Cash: LKR ${cashSales.toFixed(2)}</p>
          <p>Card: LKR ${cardSales.toFixed(2)}</p>
          <p>Top Product: ${topProduct}</p>
          <p>Low Stock Items: ${lowStockCount}</p>`,
      });
    }

    console.log(`Daily report sent for ${date}`);
  } catch (error) {
    console.error('Daily report error:', error.message);
  }
};

const scheduleDailyReport = () => {
  cron.schedule('55 23 * * *', runDailyReport, {
    timezone: 'Asia/Colombo',
  });
  console.log('Daily report cron scheduled for 11:55 PM (Asia/Colombo)');
};

module.exports = { scheduleDailyReport, runDailyReport };
