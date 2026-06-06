import { formatCurrency } from '../../utils/helpers';
import ProductThumbnail from '../common/ProductThumbnail';
import { ShoppingBag } from 'lucide-react';

const ProductGrid = ({ products, onSelect, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 px-4 pb-4">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="bg-pos-surface rounded-2xl overflow-hidden border border-pos-border animate-pulse">
            <div className="aspect-square bg-gray-700/50" />
            <div className="p-3 space-y-2">
              <div className="h-4 bg-gray-700/50 rounded-lg w-4/5" />
              <div className="h-4 bg-gray-700/50 rounded-lg w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500 gap-3">
        <div className="w-16 h-16 rounded-2xl bg-pos-surface border border-pos-border flex items-center justify-center">
          <ShoppingBag size={28} className="opacity-40" />
        </div>
        <p className="text-sm">No products found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 px-4 pb-4 overflow-y-auto">
      {products.map((product) => {
        const outOfStock = product.stock <= 0;
        const lowStock = product.stock <= product.lowStockThreshold;

        return (
          <button
            key={product._id}
            type="button"
            onClick={() => !outOfStock && onSelect(product)}
            disabled={outOfStock}
            className={`group bg-pos-surface rounded-2xl overflow-hidden text-left transition-all duration-200 flex flex-col border border-pos-border/60 shadow-pos ${
              outOfStock
                ? 'opacity-45 cursor-not-allowed'
                : 'hover:border-emerald-500/40 hover:shadow-pos-lg hover:-translate-y-0.5 active:scale-[0.98]'
            }`}
          >
            <div className="aspect-square relative overflow-hidden bg-gray-800">
              <ProductThumbnail
                src={product.images?.[0]}
                name={product.name}
                size="lg"
                variant="dark"
              />
              {lowStock && !outOfStock && (
                <span className="absolute top-2 right-2 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-red-500/90 text-white shadow">
                  Low
                </span>
              )}
              {outOfStock && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-red-300 bg-black/50 px-3 py-1 rounded-full border border-red-500/30">
                    Sold Out
                  </span>
                </div>
              )}
            </div>

            <div className="p-3 flex-1 flex flex-col gap-1.5">
              <p className="text-[13px] font-semibold text-gray-100 leading-snug line-clamp-2 min-h-[2.25rem] group-hover:text-white">
                {product.name}
              </p>
              <div className="flex items-center justify-between mt-auto">
                <span className="text-emerald-400 font-bold text-sm">{formatCurrency(product.price)}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                    lowStock
                      ? 'bg-red-500/15 text-red-400 border border-red-500/20'
                      : 'bg-gray-700/80 text-gray-400 border border-gray-600/50'
                  }`}
                >
                  {product.stock} {product.unit}
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default ProductGrid;
