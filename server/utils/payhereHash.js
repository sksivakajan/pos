const crypto = require('crypto');

const formatPayHereAmount = (amount) => Number.parseFloat(amount).toFixed(2);

const generatePayHereHash = (merchantId, orderId, amount, currency, merchantSecret) => {
  const normalizedAmount = formatPayHereAmount(amount);
  const secret = String(merchantSecret).trim();
  const secretHash = crypto.createHash('md5').update(secret).digest('hex').toUpperCase();
  const str = String(merchantId) + String(orderId) + normalizedAmount + String(currency) + secretHash;
  return crypto.createHash('md5').update(str).digest('hex').toUpperCase();
};

const verifyPayHereHash = (merchantId, orderId, amount, currency, statusCode, merchantSecret, receivedHash) => {
  const normalizedAmount = formatPayHereAmount(amount);
  const secret = String(merchantSecret).trim();
  const secretHash = crypto.createHash('md5').update(secret).digest('hex').toUpperCase();
  const str = String(merchantId) + String(orderId) + normalizedAmount + String(currency) + String(statusCode) + secretHash;
  const calculatedHash = crypto.createHash('md5').update(str).digest('hex').toUpperCase();
  return calculatedHash === receivedHash.toUpperCase();
};

module.exports = { generatePayHereHash, verifyPayHereHash, formatPayHereAmount };
