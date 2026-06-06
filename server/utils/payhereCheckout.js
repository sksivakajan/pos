const https = require('https');
const querystring = require('querystring');
const { formatPayHereAmount } = require('./payhereHash');

const sleep = (ms) => new Promise((resolve) => {
  setTimeout(resolve, ms);
});

const isSandboxMerchant = (merchantId) => String(merchantId).startsWith('1');

const getCheckoutHost = (merchantId) => (
  isSandboxMerchant(merchantId) ? 'sandbox.payhere.lk' : 'www.payhere.lk'
);

const postToPayHere = (payment) => {
  const merchantId = String(payment.merchant_id);
  const hostname = getCheckoutHost(merchantId);

  const payload = {
    sandbox: isSandboxMerchant(merchantId),
    merchant_id: merchantId,
    return_url: '',
    cancel_url: '',
    notify_url: String(payment.notify_url),
    order_id: String(payment.order_id),
    items: String(payment.items),
    amount: formatPayHereAmount(payment.amount),
    currency: String(payment.currency || 'LKR'),
    hash: String(payment.hash),
    first_name: String(payment.first_name),
    last_name: String(payment.last_name),
    email: String(payment.email),
    phone: String(payment.phone),
    address: String(payment.address),
    city: String(payment.city),
    country: String(payment.country),
    iframe: true,
  };

  const body = querystring.stringify(payload);

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname,
        path: '/pay/checkout',
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(body),
          Origin: process.env.CLIENT_URL || 'http://localhost:5173',
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          if (data.includes('error code: 1015')) {
            reject(Object.assign(new Error('PayHere is temporarily busy. Please wait 60 seconds and try again.'), { rateLimited: true }));
            return;
          }

          try {
            const parsed = JSON.parse(data.trim());
            if (parsed.status === 1 && parsed.url) {
              resolve(parsed);
            } else {
              reject(new Error(parsed.message || 'Unable to initialize PayHere payment'));
            }
          } catch {
            reject(new Error('Unable to initialize PayHere payment'));
          }
        });
      }
    );

    req.on('error', () => {
      reject(new Error('Could not connect to PayHere'));
    });

    req.write(body);
    req.end();
  });
};

const createPayHereCheckoutSession = async (payment) => {
  const delays = [0, 5000, 15000];
  let lastError;

  for (let attempt = 0; attempt < delays.length; attempt += 1) {
    if (delays[attempt] > 0) {
      await sleep(delays[attempt]);
    }

    try {
      return await postToPayHere(payment);
    } catch (error) {
      lastError = error;
      if (!error.rateLimited) {
        throw error;
      }
    }
  }

  throw lastError;
};

module.exports = { createPayHereCheckoutSession };
