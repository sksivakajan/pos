const PAYHERE_SCRIPT = 'https://www.payhere.lk/lib/payhere.js';
const PAYHERE_POPUP_NAME = 'payhere_checkout';

const CHECKOUT_FIELD_NAMES = [
  'merchant_id',
  'return_url',
  'cancel_url',
  'notify_url',
  'order_id',
  'items',
  'amount',
  'currency',
  'hash',
  'first_name',
  'last_name',
  'email',
  'phone',
  'address',
  'city',
  'country',
];

let scriptLoading = null;
let messageListenerAttached = false;
let popupWatcher = null;
let paymentHandled = false;

const removeBrokenPayHereScripts = () => {
  document.querySelectorAll('script[src*="payhere"]').forEach((el) => {
    if (el.src !== PAYHERE_SCRIPT) el.remove();
  });
};

export const loadPayHereScript = () => {
  if (window.payhere) return Promise.resolve(window.payhere);
  if (scriptLoading) return scriptLoading;

  removeBrokenPayHereScripts();

  scriptLoading = new Promise((resolve, reject) => {
    const finish = (err, result) => {
      scriptLoading = null;
      if (err) reject(err);
      else resolve(result);
    };

    const onLoad = () => {
      if (window.payhere) finish(null, window.payhere);
      else finish(new Error('PayHere SDK not available'));
    };

    const onError = () => finish(new Error('Failed to load PayHere SDK'));

    const existing = document.querySelector(`script[src="${PAYHERE_SCRIPT}"]`);

    if (existing) {
      if (window.payhere) {
        finish(null, window.payhere);
        return;
      }

      existing.addEventListener('load', onLoad, { once: true });
      existing.addEventListener('error', onError, { once: true });

      if (existing.readyState === 'complete' || existing.readyState === 'loaded') {
        setTimeout(() => {
          if (!window.payhere) onError();
        }, 100);
      }
      return;
    }

    const script = document.createElement('script');
    script.src = PAYHERE_SCRIPT;
    script.async = true;
    script.onload = onLoad;
    script.onerror = onError;
    document.head.appendChild(script);
  });

  return scriptLoading;
};

export const openPayHerePopup = () => {
  const popup = window.open(
    '',
    PAYHERE_POPUP_NAME,
    'width=520,height=720,scrollbars=yes,resizable=yes'
  );

  if (!popup) {
    throw new Error('Payment popup was blocked. Please allow popups for this site.');
  }

  return popup;
};

export const closePayHereOverlay = () => {
  document.getElementById('ph-checkout-form')?.remove();
  if (popupWatcher) {
    clearInterval(popupWatcher);
    popupWatcher = null;
  }
};

const watchPopupClosed = (popup) => {
  if (popupWatcher) clearInterval(popupWatcher);

  popupWatcher = setInterval(() => {
    if (popup.closed) {
      clearInterval(popupWatcher);
      popupWatcher = null;
      if (!paymentHandled) {
        window.payhere?.onDismissed?.();
      }
    }
  }, 500);
};

const handlePayHereMessage = (payload) => {
  if (!payload || typeof payload.type === 'undefined') return;

  const payhere = window.payhere;
  if (!payhere) return;

  paymentHandled = true;
  closePayHereOverlay();

  if (payload.type === 2) {
    payhere.onCompleted?.(payload.data);
  } else if (payload.type === 3) {
    payhere.onError?.(payload.data || 'PayHere payment error');
  } else if (payload.type === 4) {
    payhere.onDismissed?.();
  }
};

export const attachPayHereMessageListener = () => {
  if (messageListenerAttached) return;
  messageListenerAttached = true;

  window.addEventListener('message', (event) => {
    const fromPayHere = event.origin.includes('payhere.lk');
    const fromReturnPage = event.origin === window.location.origin
      && event.data?.source === 'payhere-return';

    if (!fromPayHere && !fromReturnPage) return;

    let payload = event.data;
    if (typeof payload === 'string') {
      try {
        payload = JSON.parse(payload);
      } catch {
        return;
      }
    }

    handlePayHereMessage(payload);
  });
};

const submitPayHereForm = (payment) => {
  const action = payment.checkoutAction;
  if (!action) {
    throw new Error('PayHere checkout URL missing');
  }

  document.getElementById('ph-checkout-form')?.remove();

  const form = document.createElement('form');
  form.id = 'ph-checkout-form';
  form.method = 'POST';
  form.action = action;
  form.target = PAYHERE_POPUP_NAME;
  form.style.display = 'none';

  CHECKOUT_FIELD_NAMES.forEach((name) => {
    const value = payment[name];
    if (value === undefined || value === null) return;
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = String(value);
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
};

export const startPayHerePayment = (payment, popup) => {
  if (!popup || popup.closed) {
    throw new Error('Payment popup was blocked. Please allow popups for this site.');
  }

  paymentHandled = false;
  attachPayHereMessageListener();
  watchPopupClosed(popup);
  submitPayHereForm(payment);
};

export const getPayHere = () => window.payhere || null;
