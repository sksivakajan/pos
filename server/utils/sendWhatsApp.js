const twilio = require('twilio');

let twilioClient = null;

const getTwilioClient = () => {
  if (!twilioClient && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    if (process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
      twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    }
  }
  return twilioClient;
};

const sendWhatsApp = async (to, body) => {
  try {
    const client = getTwilioClient();
    if (!client) {
      console.log('Twilio not configured, skipping WhatsApp send');
      return null;
    }

    const recipient = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
    const message = await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM,
      to: recipient,
      body,
    });
    return message;
  } catch (error) {
    console.error('WhatsApp send error:', error.message);
    return null;
  }
};

const sendDailySummary = async (data) => {
  const { date, totalSales, count, cashSales, cardSales, topProduct, lowStockCount } = data;
  const body = `🏪 *Daily Sales Report*
📅 Date: ${date}
💰 Total Sales: LKR ${totalSales.toFixed(2)}
🧾 Transactions: ${count}
💵 Cash: LKR ${cashSales.toFixed(2)}
💳 Card: LKR ${cardSales.toFixed(2)}
⭐ Top Product: ${topProduct}
📦 Low Stock Items: ${lowStockCount}`;

  return sendWhatsApp(process.env.OWNER_WHATSAPP, body);
};

const sendLowStockAlert = async (productName, stock, unit, threshold) => {
  const body = `⚠️ *Low Stock Alert*
🏪 ShopLK POS System
📦 Product: ${productName}
📊 Current Stock: ${stock} ${unit}
🔔 Threshold: ${threshold} ${unit}
Please reorder soon!`;

  return sendWhatsApp(process.env.OWNER_WHATSAPP, body);
};

const sendCustomerReceipt = async (phone, data) => {
  const { shopName, receiptNumber, date, itemCount, total, method } = data;
  const body = `🧾 *Receipt - ${shopName}*
Receipt #: ${receiptNumber}
Date: ${date}
Items: ${itemCount}
💰 Total: LKR ${total.toFixed(2)}
Payment: ${method}
Thank you for shopping with us! 🙏`;

  return sendWhatsApp(phone, body);
};

const sendShiftReport = async (data) => {
  const { cashier, totalSales, transactions, cashSales, cardSales, payhereSales, discrepancy } = data;
  const body = `📊 *Shift Closed - Z Report*
👤 Cashier: ${cashier}
💰 Total Sales: LKR ${totalSales.toFixed(2)}
🧾 Transactions: ${transactions}
💵 Cash: LKR ${cashSales.toFixed(2)}
💳 Card: LKR ${cardSales.toFixed(2)}
📱 PayHere: LKR ${payhereSales.toFixed(2)}
⚖️ Discrepancy: LKR ${discrepancy.toFixed(2)}`;

  return sendWhatsApp(process.env.OWNER_WHATSAPP, body);
};

module.exports = {
  sendWhatsApp,
  sendDailySummary,
  sendLowStockAlert,
  sendCustomerReceipt,
  sendShiftReport,
};
