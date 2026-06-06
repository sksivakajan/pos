import CartItem from './CartItem';
import CustomerSelect from './CustomerSelect';
import CouponInput from './CouponInput';
import DiscountInput from './DiscountInput';
import { formatCurrency } from '../../utils/helpers';
import { CreditCard, Pause, Trash2, ClipboardList, ShoppingCart, Receipt } from 'lucide-react';

const CartPanel = ({
  items,
  totals,
  customer,
  onUpdateQty,
  onRemove,
  onUpdateDiscount,
  onSetCustomer,
  onSetDiscount,
  onApplyCoupon,
  onClearCoupon,
  coupon,
  discountType,
  discountValue,
  loyaltyRedeem,
  onSetLoyaltyRedeem,
  onCharge,
  onHold,
  onClear,
  onHeld,
  heldCount,
}) => {
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="flex flex-col h-full bg-pos-surface border-l border-pos-border shadow-pos-lg">
      {/* Cart header */}
      <div className="px-4 py-3 border-b border-pos-border bg-pos-bg/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
              <Receipt size={16} className="text-emerald-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Current Bill</h2>
              <p className="text-[11px] text-gray-500">{itemCount} item{itemCount !== 1 ? 's' : ''}</p>
            </div>
          </div>
          {items.length > 0 && (
            <span className="text-lg font-bold text-emerald-400">{formatCurrency(totals.total)}</span>
          )}
        </div>
      </div>

      {/* Cart items */}
      <div className="flex-1 overflow-y-auto p-3">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4 py-12">
            <div className="w-20 h-20 rounded-2xl bg-pos-bg border border-pos-border flex items-center justify-center mb-4">
              <ShoppingCart size={32} className="text-gray-600" />
            </div>
            <p className="text-gray-400 font-medium text-sm">Cart is empty</p>
            <p className="text-gray-600 text-xs mt-1">Tap a product to add it</p>
          </div>
        ) : (
          items.map((item) => (
            <CartItem
              key={item.productId}
              item={item}
              onUpdateQty={onUpdateQty}
              onRemove={onRemove}
              onUpdateDiscount={onUpdateDiscount}
            />
          ))
        )}
      </div>

      {/* Checkout footer */}
      <div className="border-t border-pos-border bg-pos-bg/80 p-4 space-y-3 overflow-visible shrink-0">
        <CustomerSelect customer={customer} onSelect={onSetCustomer} />
        <CouponInput onApply={onApplyCoupon} onClear={onClearCoupon} coupon={coupon} />
        <DiscountInput discountType={discountType} discountValue={discountValue} onChange={onSetDiscount} />

        {customer && customer.loyaltyPoints > 0 && (
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <span className="text-xs text-amber-300">Redeem points ({customer.loyaltyPoints})</span>
            <input
              type="number"
              min="0"
              max={customer.loyaltyPoints}
              value={loyaltyRedeem}
              onChange={(e) => onSetLoyaltyRedeem(Number(e.target.value))}
              className="w-16 px-2 py-1 bg-pos-surface border border-pos-border rounded-lg text-white text-sm text-center"
            />
          </div>
        )}

        <div className="rounded-xl bg-pos-bg border border-pos-border p-3 space-y-1.5 text-sm">
          <div className="flex justify-between text-gray-400">
            <span>Subtotal</span><span>{formatCurrency(totals.subtotal)}</span>
          </div>
          {totals.itemDiscountTotal > 0 && (
            <div className="flex justify-between text-gray-400">
              <span>Item Discounts</span><span className="text-red-400">-{formatCurrency(totals.itemDiscountTotal)}</span>
            </div>
          )}
          {totals.billDiscount > 0 && (
            <div className="flex justify-between text-gray-400">
              <span>Bill Discount</span><span className="text-red-400">-{formatCurrency(totals.billDiscount)}</span>
            </div>
          )}
          {totals.couponDiscount > 0 && (
            <div className="flex justify-between text-gray-400">
              <span>Coupon</span><span className="text-red-400">-{formatCurrency(totals.couponDiscount)}</span>
            </div>
          )}
          {totals.loyaltyDiscount > 0 && (
            <div className="flex justify-between text-gray-400">
              <span>Loyalty</span><span className="text-red-400">-{formatCurrency(totals.loyaltyDiscount)}</span>
            </div>
          )}
          {totals.tax > 0 && (
            <div className="flex justify-between text-gray-400">
              <span>Tax</span><span>{formatCurrency(totals.tax)}</span>
            </div>
          )}
          <div className="flex justify-between items-center pt-2 mt-1 border-t border-pos-border">
            <span className="text-base font-bold text-white">TOTAL</span>
            <span className="text-2xl font-bold text-emerald-400">{formatCurrency(totals.total)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCharge}
            disabled={items.length === 0}
            className="col-span-2 flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-white py-4 rounded-2xl font-bold text-base shadow-lg shadow-emerald-900/30 transition-all min-h-touch"
          >
            <CreditCard size={22} /> CHARGE
          </button>
          <button
            type="button"
            onClick={onHold}
            disabled={items.length === 0}
            className="flex items-center justify-center gap-2 bg-amber-600/90 hover:bg-amber-500 disabled:opacity-40 text-white py-3 rounded-xl font-semibold text-sm transition-colors min-h-touch"
          >
            <Pause size={16} /> HOLD
          </button>
          <button
            type="button"
            onClick={onHeld}
            className="relative flex items-center justify-center gap-2 bg-blue-600/90 hover:bg-blue-500 text-white py-3 rounded-xl font-semibold text-sm transition-colors min-h-touch"
          >
            <ClipboardList size={16} /> HELD
            {heldCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center shadow">
                {heldCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={items.length === 0}
            className="col-span-2 flex items-center justify-center gap-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 disabled:opacity-40 text-red-400 py-3 rounded-xl font-semibold text-sm transition-colors min-h-touch"
          >
            <Trash2 size={16} /> CLEAR CART
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPanel;
