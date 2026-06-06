const https = require('https');

const isSandboxMerchant = (merchantId) => String(merchantId).startsWith('1');

const getCheckoutHost = (merchantId) => (
  isSandboxMerchant(merchantId || process.env.PAYHERE_MERCHANT_ID)
    ? 'sandbox.payhere.lk'
    : 'www.payhere.lk'
);

let statusCache = {
  ok: true,
  message: '',
  retryAfterSeconds: 0,
  checkedAt: 0,
};

const checkPayHereGateway = () => new Promise((resolve) => {
  const hostname = getCheckoutHost();

  const req = https.request(
    {
      hostname,
      path: '/pay/checkout',
      method: 'HEAD',
    },
    (res) => {
      const retryAfter = Number.parseInt(res.headers['retry-after'] || '0', 10);
      if (res.statusCode === 429) {
        resolve({
          ok: false,
          message: retryAfter > 0
            ? `PayHere sandbox is busy. Try again in about ${Math.ceil(retryAfter / 60)} minutes.`
            : 'PayHere sandbox is temporarily busy. Please wait and try again.',
          retryAfterSeconds: retryAfter,
        });
        return;
      }

      resolve({ ok: true, message: '', retryAfterSeconds: 0 });
    }
  );

  req.on('error', () => {
    resolve({
      ok: false,
      message: 'Could not reach PayHere. Check your internet connection.',
      retryAfterSeconds: 0,
    });
  });

  req.end();
});

const getCachedGatewayStatus = async () => {
  const now = Date.now();
  if (now - statusCache.checkedAt < 60000) {
    return statusCache;
  }

  const result = await checkPayHereGateway();
  statusCache = {
    ...result,
    checkedAt: now,
  };

  return statusCache;
};

module.exports = { getCachedGatewayStatus };
