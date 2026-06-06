const { generatePayHereHash, formatPayHereAmount } = require('./payhereHash');

const getCheckoutAction = () => (
  process.env.PAYHERE_SANDBOX === 'true'
    ? 'https://sandbox.payhere.lk/pay/checkout'
    : 'https://www.payhere.lk/pay/checkout'
);

const getNotifyUrl = () => {
  if (process.env.PAYHERE_NOTIFY_URL) {
    return process.env.PAYHERE_NOTIFY_URL;
  }
  const serverUrl = (process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5001}`).replace(/\/$/, '');
  return `${serverUrl}/api/payment/notify`;
};

const buildCheckoutFormFields = ({
  merchantId,
  merchantSecret,
  orderId,
  amount,
  items,
  customer = {},
  settings = {},
}) => {
  const currency = 'LKR';
  const normalizedAmount = formatPayHereAmount(amount);
  const clientBase = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');

  const hash = generatePayHereHash(
    merchantId,
    orderId,
    normalizedAmount,
    currency,
    merchantSecret
  );

  return {
    merchant_id: String(merchantId),
    return_url: `${clientBase}/payhere-return/${orderId}`,
    cancel_url: `${clientBase}/pos`,
    notify_url: getNotifyUrl(),
    order_id: String(orderId),
    items: String(items),
    amount: normalizedAmount,
    currency,
    hash,
    first_name: customer.first_name || 'Customer',
    last_name: customer.last_name || 'POS',
    email: customer.email || 'customer@pos.lk',
    phone: customer.phone || '0771234567',
    address: customer.address || settings.address || 'Colombo',
    city: customer.city || 'Colombo',
    country: customer.country || 'Sri Lanka',
  };
};

module.exports = { buildCheckoutFormFields, getCheckoutAction, getNotifyUrl };
