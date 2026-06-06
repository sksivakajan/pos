const twilio = require('twilio');
const Settings = require('../models/Settings');
const { toWhatsAppAddress, normalizePhoneE164 } = require('./phoneFormat');

let twilioClient = null;

const getTwilioClient = () => {
  if (!twilioClient && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    if (process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
      twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    }
  }
  return twilioClient;
};

const TWILIO_ERROR_HINTS = {
  63015: 'This phone has not joined the Twilio WhatsApp sandbox. Send join <code> to +1 415 523 8886 from the SAME phone you want to receive messages on, then update Owner WhatsApp in Admin Settings.',
  63007: 'WhatsApp sandbox is not active for this Twilio account. Open Twilio Console → Messaging → Try WhatsApp and activate the sandbox.',
};

const getSandboxJoinedPhones = async () => {
  const client = getTwilioClient();
  if (!client) return [];

  const sandboxNumber = process.env.TWILIO_WHATSAPP_FROM?.replace(/^whatsapp:/i, '') || '+14155238886';
  const inbound = await client.messages.list({
    to: `whatsapp:${sandboxNumber.replace(/^whatsapp:/i, '')}`,
    limit: 20,
  });

  const joined = new Set();
  inbound.forEach((msg) => {
    const body = String(msg.body || '').trim().toLowerCase();
    if (body.startsWith('join ') && msg.from?.startsWith('whatsapp:')) {
      joined.add(msg.from.replace(/^whatsapp:/i, ''));
    }
  });

  return [...joined];
};

const resolveOwnerWhatsApp = async () => {
  const settings = await Settings.findOne();
  const raw = settings?.ownerWhatsApp || process.env.OWNER_WHATSAPP;
  if (!raw) return null;
  return toWhatsAppAddress(String(raw).replace(/^whatsapp:/i, ''));
};

const formatTwilioError = async (message, targetPhone) => {
  const code = message.errorCode;
  let error = message.errorMessage || TWILIO_ERROR_HINTS[code] || `Message ${message.status}`;

  if (code === 63015) {
    const joined = await getSandboxJoinedPhones();
    const target = normalizePhoneE164(targetPhone?.replace(/^whatsapp:/i, ''));
    if (joined.length > 0) {
      const joinedNormalized = joined.map((p) => normalizePhoneE164(p));
      if (!joinedNormalized.includes(target)) {
        error = `Sending to ${target}, but sandbox was joined from ${joinedNormalized.join(', ')}. Update Owner WhatsApp in Admin → Settings to match the phone that sent "join bag-tent".`;
      }
    }
  }

  return error;
};

const waitForMessageStatus = async (client, sid, attempts = 4) => {
  let last;
  for (let i = 0; i < attempts; i += 1) {
    await new Promise((resolve) => { setTimeout(resolve, 1500); });
    last = await client.messages(sid).fetch();
    if (['delivered', 'read', 'sent', 'failed', 'undelivered'].includes(last.status)) {
      break;
    }
  }
  return last;
};

const sendWhatsApp = async (to, body) => {
  try {
    const client = getTwilioClient();
    if (!client) {
      console.log('Twilio not configured, skipping WhatsApp send');
      return { ok: false, error: 'Twilio is not configured' };
    }

    const recipient = to.startsWith('whatsapp:')
      ? toWhatsAppAddress(to.replace(/^whatsapp:/i, ''))
      : toWhatsAppAddress(to);

    if (!recipient) {
      return { ok: false, error: 'Invalid phone number' };
    }

    const message = await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM,
      to: recipient,
      body,
    });

    console.log(`WhatsApp queued to ${recipient} (${message.sid})`);
    const updated = await waitForMessageStatus(client, message.sid);

    if (updated.status === 'failed' || updated.status === 'undelivered') {
      const error = await formatTwilioError(updated, recipient);
      console.error('WhatsApp delivery failed:', error);
      return { ok: false, error, status: updated.status, errorCode: updated.errorCode };
    }

    console.log(`WhatsApp ${updated.status} to ${recipient}`);
    return {
      ok: true,
      sid: updated.sid,
      status: updated.status,
      to: recipient,
    };
  } catch (error) {
    console.error('WhatsApp send error:', error.message);
    return { ok: false, error: error.message };
  }
};

const sendDailySummary = async (data) => {
  const { date, totalSales, count, cashSales, cardSales, topProduct, lowStockCount } = data;
  const body = `Daily Sales Report - ShopLK
Date: ${date}
Total Sales: LKR ${totalSales.toFixed(2)}
Transactions: ${count}
Cash: LKR ${cashSales.toFixed(2)}
Card: LKR ${cardSales.toFixed(2)}
Top Product: ${topProduct}
Low Stock Items: ${lowStockCount}`;

  const owner = await resolveOwnerWhatsApp();
  if (!owner) {
    return { ok: false, error: 'Owner WhatsApp not configured in Settings or .env' };
  }
  return sendWhatsApp(owner, body);
};

const sendLowStockAlert = async (productName, stock, unit, threshold) => {
  const body = `Low Stock Alert - ShopLK POS
Product: ${productName}
Current Stock: ${stock} ${unit}
Threshold: ${threshold} ${unit}
Please reorder soon.`;

  const owner = await resolveOwnerWhatsApp();
  if (!owner) {
    return { ok: false, error: 'Owner WhatsApp not configured' };
  }
  return sendWhatsApp(owner, body);
};

const sendCustomerReceipt = async (phone, data) => {
  const { shopName, receiptNumber, date, itemCount, total, method } = data;
  const body = `Receipt - ${shopName}
Receipt #: ${receiptNumber}
Date: ${date}
Items: ${itemCount}
Total: LKR ${total.toFixed(2)}
Payment: ${method}
Thank you for shopping with us!`;

  return sendWhatsApp(phone, body);
};

const sendShiftReport = async (data) => {
  const { cashier, totalSales, transactions, cashSales, cardSales, payhereSales, discrepancy } = data;
  const body = `Shift Closed - Z Report
Cashier: ${cashier}
Total Sales: LKR ${totalSales.toFixed(2)}
Transactions: ${transactions}
Cash: LKR ${cashSales.toFixed(2)}
Card: LKR ${cardSales.toFixed(2)}
PayHere: LKR ${payhereSales.toFixed(2)}
Discrepancy: LKR ${discrepancy.toFixed(2)}`;

  const owner = await resolveOwnerWhatsApp();
  if (!owner) {
    return { ok: false, error: 'Owner WhatsApp not configured' };
  }
  return sendWhatsApp(owner, body);
};

module.exports = {
  sendWhatsApp,
  sendDailySummary,
  sendLowStockAlert,
  sendCustomerReceipt,
  sendShiftReport,
  getSandboxJoinedPhones,
};
