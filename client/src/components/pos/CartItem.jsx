import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';
import ProductThumbnail from '../common/ProductThumbnail';

const CartItem = ({ item, onUpdateQty, onRemove, onUpdateDiscount }) => (
  <div className="bg-pos-bg rounded-xl p-3 mb-2 border border-pos-border/60">
    <div className="flex gap-3">
      <ProductThumbnail src={item.image} name={item.name} size="sm" variant="dark" />

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold text-white text-sm leading-tight truncate">{item.name}</p>
            <p className="text-xs text-gray-500 mt-0.5">{formatCurrency(item.price)} / {item.unit}</p>
          </div>
          <button
            type="button"
            onClick={() => onRemove(item.productId)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
          >
            <Trash2 size={14} />
          </button>
        </div>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateQty(item.productId, item.quantity - 1)}
              className="w-8 h-8 bg-pos-surface border border-pos-border rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors"
            >
              <Minus size={14} />
            </button>
            <span className="text-base font-bold text-white w-7 text-center">{item.quantity}</span>
            <button
              type="button"
              onClick={() => onUpdateQty(item.productId, item.quantity + 1)}
              className="w-8 h-8 bg-pos-surface border border-pos-border rounded-lg flex items-center justify-center hover:bg-gray-600 transition-colors"
            >
              <Plus size={14} />
            </button>
          </div>
          <span className="text-emerald-400 font-bold text-sm">
            {formatCurrency(item.price * item.quantity - (item.itemDiscount || 0))}
          </span>
        </div>
      </div>
    </div>
  </div>
);

export default CartItem;
