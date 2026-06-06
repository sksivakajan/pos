import { X, Clock } from 'lucide-react';
import { formatCurrency, getTimeHeld } from '../../utils/helpers';

const HeldSales = ({ isOpen, onClose, heldSales, onRestore, onDelete }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="bg-gray-800 rounded-2xl w-full max-w-md mx-4 max-h-[80vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-lg font-bold text-white">Held Sales ({heldSales.length})</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={24} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {heldSales.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No held sales</p>
          ) : (
            heldSales.map((sale) => (
              <div key={sale._id} className="bg-pos-card rounded-lg p-3 mb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">{sale.receiptNumber}</p>
                    <p className="text-sm text-gray-400">
                      {sale.customer?.name || 'Walk-in'} • {sale.items.length} items
                    </p>
                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                      <Clock size={12} /> {getTimeHeld(sale.createdAt)}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-green-400 font-bold">{formatCurrency(sale.totalAmount)}</p>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => onRestore(sale)}
                        className="px-3 py-1 bg-green-600 rounded text-xs text-white hover:bg-green-700"
                      >
                        Restore
                      </button>
                      <button
                        onClick={() => onDelete(sale._id)}
                        className="px-3 py-1 bg-red-600 rounded text-xs text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default HeldSales;
