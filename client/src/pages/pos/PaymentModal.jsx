import { useState, useEffect } from 'react';
import { X, Banknote, CreditCard, Smartphone, Star, Wallet, Split } from 'lucide-react';
import ChangeCalculator from '../../components/pos/ChangeCalculator';
import { formatCurrency } from '../../utils/helpers';
import { loadPayHereScript, openPayHerePopup, startPayHerePayment } from '../../utils/payhere';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

const PaymentModal = ({ isOpen, onClose, cartData, totals, onSuccess }) => {
  const [method, setMethod] = useState('cash');
  const [cashReceived, setCashReceived] = useState(0);
  const [loading, setLoading] = useState(false);
  const [splitPayments, setSplitPayments] = useState([
    { method: 'cash', amount: 0 },
    { method: 'card', amount: 0 },
  ]);
  const [payhereReady, setPayhereReady] = useState(!!window.payhere);
  const [payhereLoadError, setPayhereLoadError] = useState(false);

  useEffect(() => {
    if (isOpen && method === 'payhere') {
      setPayhereLoadError(false);
      loadPayHereScript()
        .then(() => {
          setPayhereReady(true);
          setPayhereLoadError(false);
        })
        .catch(() => {
          setPayhereReady(false);
          setPayhereLoadError(true);
        });
    }
  }, [isOpen, method]);

  if (!isOpen) return null;

  const buildSalePayload = (paymentMethod, extra = {}) => ({
    items: cartData.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      itemDiscount: item.itemDiscount || 0,
    })),
    customerId: cartData.customer?._id,
    discountType: cartData.discountType,
    discountValue: cartData.discountValue,
    couponCode: cartData.coupon?.code,
    paymentMethod,
    loyaltyRedeem: cartData.loyaltyRedeem,
    ...extra,
  });

  const handleConfirm = async () => {
    setLoading(true);
    try {
      let payload;

      if (method === 'cash') {
        if (cashReceived < totals.total) {
          toast.error('Insufficient cash received');
          setLoading(false);
          return;
        }
        payload = buildSalePayload('cash', {
          cashReceived,
          changeGiven: cashReceived - totals.total,
        });
      } else if (method === 'split') {
        const total = splitPayments.reduce((s, p) => s + Number(p.amount), 0);
        if (Math.abs(total - totals.total) > 0.01) {
          toast.error('Split amounts must equal total');
          setLoading(false);
          return;
        }
        payload = buildSalePayload('split', { splitPayments });
      } else if (method === 'loyalty') {
        payload = buildSalePayload('loyalty');
      } else if (method === 'store_credit') {
        if (cartData.customer?.storeCredit < totals.total) {
          toast.error('Insufficient store credit');
          setLoading(false);
          return;
        }
        payload = buildSalePayload('store_credit');
      } else if (method === 'payhere') {
        let popup;
        try {
          popup = openPayHerePopup();
        } catch (error) {
          toast.error(error.message || 'Please allow popups for PayHere');
          setLoading(false);
          return;
        }

        try {
          const { data: gateway } = await api.get('/payment/gateway-status');
          if (!gateway.ok) {
            popup.close();
            toast.error(gateway.message || 'PayHere is temporarily unavailable');
            setLoading(false);
            return;
          }
        } catch {
          popup.close();
          toast.error('Could not check PayHere status');
          setLoading(false);
          return;
        }

        let payhere;
        try {
          payhere = await loadPayHereScript();
        } catch {
          popup.close();
          toast.error('PayHere SDK could not load. Check your internet connection.');
          setLoading(false);
          return;
        }

        let data;
        try {
          ({ data } = await api.post('/payment/initiate', buildSalePayload('payhere')));
        } catch (error) {
          popup.close();
          toast.error(error.response?.data?.message || 'Could not start PayHere payment');
          setLoading(false);
          return;
        }

        payhere.onCompleted = async (orderId) => {
          try {
            let saleData = data;
            if (import.meta.env.VITE_PAYHERE_SANDBOX === 'true') {
              const { data: confirmed } = await api.post(`/payment/confirm/${orderId || data.order_id}`);
              saleData = confirmed;
            } else {
              const { data: verified } = await api.get(`/payment/verify/${orderId || data.order_id}`);
              saleData = verified;
            }
            toast.success('PayHere payment successful!');
            onSuccess({ sale: saleData.sale, settings: cartData.settings });
          } catch {
            toast.error('Payment succeeded but could not finalize sale');
          }
        };
        payhere.onDismissed = () => {
          toast.error('Payment cancelled');
          setLoading(false);
        };
        payhere.onError = (error) => {
          toast.error(error || 'PayHere payment error');
          setLoading(false);
        };

        try {
          startPayHerePayment(data, popup);
          toast.success('Complete payment in the PayHere window', { duration: 4000 });
        } catch (error) {
          popup.close();
          toast.error(error.message || 'PayHere could not start');
          setLoading(false);
          return;
        }
        setLoading(false);
        return;
      } else {
        payload = buildSalePayload(method);
      }

      const { data } = await api.post('/sales', payload);
      setLoading(false);
      onSuccess(data);
      return;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'cash', label: 'Cash', icon: Banknote },
    { id: 'card', label: 'Card', icon: CreditCard },
    { id: 'payhere', label: 'PayHere', icon: Smartphone },
    { id: 'loyalty', label: 'Points', icon: Star },
    { id: 'store_credit', label: 'Credit', icon: Wallet },
    { id: 'split', label: 'Split', icon: Split },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="bg-gray-800 rounded-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">Payment — {formatCurrency(totals.total)}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={24} /></button>
        </div>

        <div className="flex flex-wrap gap-1 p-3 border-b border-gray-700">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setMethod(id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium ${
                method === id ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        <div className="p-4">
          {method === 'cash' && (
            <ChangeCalculator total={totals.total} cashReceived={cashReceived} onChange={setCashReceived} />
          )}
          {method === 'card' && (
            <div className="text-center py-8">
              <CreditCard size={48} className="mx-auto text-blue-400 mb-4" />
              <p className="text-gray-300">Mark as card payment (in-store terminal)</p>
              <p className="text-2xl font-bold text-white mt-2">{formatCurrency(totals.total)}</p>
            </div>
          )}
          {method === 'payhere' && (
            <div className="text-center py-8">
              <Smartphone size={48} className="mx-auto text-green-400 mb-4" />
              <p className="text-gray-300">Pay via PayHere online gateway</p>
              <p className="text-2xl font-bold text-white mt-2">{formatCurrency(totals.total)}</p>
              {!payhereReady && !payhereLoadError && (
                <p className="text-xs text-amber-400 mt-3">Loading PayHere...</p>
              )}
              {payhereLoadError && (
                <p className="text-xs text-red-400 mt-3">Could not load PayHere. Refresh and try again.</p>
              )}
              {window.location.hostname === '127.0.0.1' && (
                <p className="text-xs text-amber-400 mt-3">
                  Open the app at http://localhost:5173 (not 127.0.0.1) for PayHere.
                </p>
              )}
              <p className="text-xs text-gray-400 mt-3 max-w-xs mx-auto">
                PayHere opens in a popup window. If sandbox shows Error 1015, wait about 18 minutes and try again, or use Cash/Card.
              </p>
            </div>
          )}
          {method === 'loyalty' && (
            <div className="text-center py-8">
              <Star size={48} className="mx-auto text-yellow-400 mb-4" />
              <p className="text-gray-300">Pay with loyalty points</p>
              <p className="text-sm text-gray-400 mt-2">
                Available: {cartData.customer?.loyaltyPoints || 0} points
              </p>
            </div>
          )}
          {method === 'store_credit' && (
            <div className="text-center py-8">
              <Wallet size={48} className="mx-auto text-purple-400 mb-4" />
              <p className="text-gray-300">Pay with store credit</p>
              <p className="text-sm text-gray-400 mt-2">
                Available: {formatCurrency(cartData.customer?.storeCredit || 0)}
              </p>
            </div>
          )}
          {method === 'split' && (
            <div className="space-y-3">
              {splitPayments.map((sp, i) => (
                <div key={i} className="flex gap-2">
                  <select
                    value={sp.method}
                    onChange={(e) => {
                      const updated = [...splitPayments];
                      updated[i].method = e.target.value;
                      setSplitPayments(updated);
                    }}
                    className="px-3 py-2 bg-gray-700 rounded text-white"
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="payhere">PayHere</option>
                  </select>
                  <input
                    type="number"
                    value={sp.amount || ''}
                    onChange={(e) => {
                      const updated = [...splitPayments];
                      updated[i].amount = Number(e.target.value);
                      setSplitPayments(updated);
                    }}
                    placeholder="Amount"
                    className="flex-1 px-3 py-2 bg-gray-700 rounded text-white"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-700">
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-xl font-bold text-lg"
          >
            {loading ? 'Processing...' : 'Confirm Payment'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
