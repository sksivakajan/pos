import { useState, useEffect, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { setSettings } from '../../features/cart/cartSlice';
import POSLayout from '../../components/layout/POSLayout';
import ProductSearch from '../../components/pos/ProductSearch';
import ProductGrid from '../../components/pos/ProductGrid';
import BarcodeScanner from '../../components/pos/BarcodeScanner';
import CartPanel from '../../components/pos/CartPanel';
import PaymentModal from './PaymentModal';
import HeldSales from './HeldSales';
import { useCart } from '../../hooks/useCart';
import { useShift } from '../../hooks/useShift';
import { debounce } from '../../utils/helpers';
import { printReceipt } from '../../utils/printReceipt';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { Clock, LayoutGrid, LogOut as LogOutIcon } from 'lucide-react';
import ConfirmModal from '../../components/common/ConfirmModal';

const POSScreen = () => {
  const dispatch = useDispatch();
  const cart = useCart();
  const { current: shift, showOpenModal, fetchShift, openShift, closeShift } = useShift();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [heldOpen, setHeldOpen] = useState(false);
  const [heldSales, setHeldSales] = useState([]);
  const [clearConfirm, setClearConfirm] = useState(false);
  const [openingCash, setOpeningCash] = useState('');
  const [closingCash, setClosingCash] = useState('');
  const [showCloseShift, setShowCloseShift] = useState(false);

  const fetchProducts = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get('/products', { params: { limit: 50, ...params } });
      setProducts(data.products || []);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  const debouncedSearch = useCallback(
    debounce((term) => fetchProducts({ search: term, category: selectedCategory || undefined }), 300),
    [selectedCategory, fetchProducts]
  );

  useEffect(() => {
    fetchShift();
    api.get('/categories').then(({ data }) => setCategories(data));
    api.get('/reports/settings').then(({ data }) => dispatch(setSettings(data)));
    fetchProducts();
    fetchHeldSales();
  }, []);

  useEffect(() => {
    debouncedSearch(search);
  }, [search, debouncedSearch]);

  useEffect(() => {
    fetchProducts({ category: selectedCategory || undefined, search: search || undefined });
  }, [selectedCategory]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F2') { e.preventDefault(); setScannerOpen(true); }
      if (e.key === 'F3') { e.preventDefault(); handleHold(); }
      if (e.key === 'F4') { e.preventDefault(); setHeldOpen(true); }
      if (e.key === 'Escape') { setScannerOpen(false); setPaymentOpen(false); setHeldOpen(false); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart.items]);

  const fetchHeldSales = async () => {
    try {
      const { data } = await api.get('/sales/held');
      setHeldSales(data);
    } catch (error) { /* ignore */ }
  };

  const handleProductSelect = (product) => {
    if (product.stock <= 0) {
      toast.error(`${product.name} is out of stock`);
      return;
    }
    cart.addToCart(product);
    toast.success(`Added ${product.name}`);
  };

  const validateCartStock = async () => {
    for (const item of cart.items) {
      try {
        const { data } = await api.get(`/products/${item.productId}`);
        if (data.stock < item.quantity) {
          toast.error(`Insufficient stock for ${item.name}. Available: ${data.stock}`);
          return false;
        }
      } catch {
        toast.error(`Could not verify stock for ${item.name}`);
        return false;
      }
    }
    return true;
  };

  const handleCharge = async () => {
    if (cart.items.length === 0) return;
    const valid = await validateCartStock();
    if (valid) setPaymentOpen(true);
  };

  const handleBarcodeScan = async (barcode) => {
    try {
      const { data } = await api.get(`/products/barcode/${barcode}`);
      handleProductSelect(data);
    } catch (error) {
      toast.error('Product not found — add manually');
    }
  };

  const handleApplyCoupon = async (code) => {
    try {
      const { data } = await api.post('/coupons/validate', {
        code,
        orderAmount: cart.totals.subtotal - cart.totals.itemDiscountTotal - cart.totals.billDiscount,
      });
      cart.setCoupon(data.coupon, data.discount);
      toast.success('Coupon applied!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid coupon');
    }
  };

  const handleHold = async () => {
    if (cart.items.length === 0) return;
    try {
      await api.post('/sales/hold', {
        items: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity, itemDiscount: i.itemDiscount })),
        customerId: cart.customer?._id,
        discountType: cart.discountType,
        discountValue: cart.discountValue,
        couponCode: cart.coupon?.code,
      });
      cart.clearCart();
      fetchHeldSales();
      toast.success('Sale held');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to hold sale');
    }
  };

  const handleRestoreHeld = (sale) => {
    cart.restoreCart(sale);
    setHeldOpen(false);
    toast.success('Sale restored');
  };

  const handleDeleteHeld = async (id) => {
    await api.delete(`/sales/held/${id}`);
    fetchHeldSales();
    toast.success('Held sale deleted');
  };

  const handlePaymentSuccess = (data) => {
    cart.clearCart();
    setPaymentOpen(false);
    fetchShift();
    fetchProducts();
    toast.success('Sale completed!');

    setTimeout(() => {
      try {
        printReceipt(data.sale, data.settings);
      } catch {
        toast.error('Could not open print dialog');
      }
    }, 300);
  };

  const handleOpenShift = async () => {
    await openShift(Number(openingCash) || 0);
    toast.success('Shift opened');
  };

  const handleCloseShift = async () => {
    await closeShift(Number(closingCash) || 0);
    setShowCloseShift(false);
    toast.success('Shift closed');
  };

  if (showOpenModal) {
    return (
      <POSLayout>
        <div className="flex items-center justify-center h-full">
          <div className="bg-pos-card rounded-2xl p-8 max-w-md w-full mx-4">
            <Clock size={48} className="mx-auto text-green-400 mb-4" />
            <h2 className="text-xl font-bold text-white text-center mb-4">Open Shift</h2>
            <input
              type="number"
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
              placeholder="Opening cash amount (LKR)"
              className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white text-center text-xl mb-4"
            />
            <button onClick={handleOpenShift} className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold">
              Open Shift
            </button>
          </div>
        </div>
      </POSLayout>
    );
  }

  return (
    <POSLayout>
      <div className="flex h-full">
        {/* Products panel */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <ProductSearch value={search} onChange={setSearch} onScanClick={() => setScannerOpen(true)} />

          {/* Toolbar */}
          <div className="flex items-center gap-2 px-4 pb-3">
            <div className="flex items-center gap-1.5 flex-1 overflow-x-auto scrollbar-hide">
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  !selectedCategory
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
                    : 'bg-pos-surface text-gray-400 border border-pos-border hover:text-white hover:border-gray-500'
                }`}
              >
                <LayoutGrid size={14} />
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => setSelectedCategory(cat._id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat._id
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
                      : 'bg-pos-surface text-gray-400 border border-pos-border hover:text-white hover:border-gray-500'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowCloseShift(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-colors shrink-0"
            >
              <LogOutIcon size={14} />
              <span className="hidden sm:inline">Close Shift</span>
            </button>
          </div>

          {/* Product count */}
          {!loading && (
            <div className="px-4 pb-2">
              <p className="text-[11px] text-gray-500 font-medium uppercase tracking-wider">
                {products.length} product{products.length !== 1 ? 's' : ''} available
              </p>
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            <ProductGrid products={products} onSelect={handleProductSelect} loading={loading} />
          </div>
        </div>

        {/* Cart panel */}
        <div className="w-[380px] lg:w-[420px] shrink-0">
          <CartPanel
            items={cart.items}
            totals={cart.totals}
            customer={cart.customer}
            onUpdateQty={cart.updateQuantity}
            onRemove={cart.removeFromCart}
            onUpdateDiscount={cart.updateItemDiscount}
            onSetCustomer={cart.setCustomer}
            onSetDiscount={cart.setDiscount}
            onApplyCoupon={handleApplyCoupon}
            onClearCoupon={cart.clearCoupon}
            coupon={cart.coupon}
            discountType={cart.discountType}
            discountValue={cart.discountValue}
            loyaltyRedeem={cart.loyaltyRedeem}
            onSetLoyaltyRedeem={cart.setLoyaltyRedeem}
            onCharge={handleCharge}
            onHold={handleHold}
            onClear={() => setClearConfirm(true)}
            onHeld={() => { fetchHeldSales(); setHeldOpen(true); }}
            heldCount={heldSales.length}
          />
        </div>
      </div>

      <BarcodeScanner isOpen={scannerOpen} onClose={() => setScannerOpen(false)} onScan={handleBarcodeScan} />
      <PaymentModal
        isOpen={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        cartData={cart}
        totals={cart.totals}
        onSuccess={handlePaymentSuccess}
      />
      <HeldSales
        isOpen={heldOpen}
        onClose={() => setHeldOpen(false)}
        heldSales={heldSales}
        onRestore={handleRestoreHeld}
        onDelete={handleDeleteHeld}
      />
      <ConfirmModal
        isOpen={clearConfirm}
        onClose={() => setClearConfirm(false)}
        onConfirm={() => { cart.clearCart(); setClearConfirm(false); }}
        title="Clear Cart"
        message="Are you sure you want to clear the cart?"
        confirmText="Clear"
        danger
      />

      {showCloseShift && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="bg-gray-800 rounded-2xl p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold text-white mb-4">Close Shift</h2>
            <p className="text-gray-400 text-sm mb-4">Enter the physical cash count</p>
            <input
              type="number"
              value={closingCash}
              onChange={(e) => setClosingCash(e.target.value)}
              placeholder="Closing cash (LKR)"
              className="w-full px-4 py-3 bg-gray-700 rounded-xl text-white text-center text-xl mb-4"
            />
            <div className="flex gap-3">
              <button onClick={() => setShowCloseShift(false)} className="flex-1 py-3 bg-gray-600 rounded-xl text-white">Cancel</button>
              <button onClick={handleCloseShift} className="flex-1 py-3 bg-red-600 rounded-xl text-white font-bold">Close Shift</button>
            </div>
          </div>
        </div>
      )}
    </POSLayout>
  );
};

export default POSScreen;
