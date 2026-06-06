import { useRef, useEffect } from 'react';
import { Search, ScanLine } from 'lucide-react';

const ProductSearch = ({ value, onChange, onScanClick }) => {
  const inputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F1') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="px-4 pt-4 pb-2">
      <div className="relative flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Search by name or barcode..."
            className="w-full pl-11 pr-20 py-3.5 bg-pos-surface border border-pos-border rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 text-base shadow-inner"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-gray-700/80 border border-gray-600 text-[10px] text-gray-400 font-mono">
            F1
          </kbd>
        </div>
        {onScanClick && (
          <button
            type="button"
            onClick={onScanClick}
            className="flex items-center gap-2 px-4 py-3.5 bg-blue-600 hover:bg-blue-500 rounded-2xl text-white font-medium text-sm shadow-lg transition-colors shrink-0"
          >
            <ScanLine size={18} />
            <span className="hidden sm:inline">Scan</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductSearch;
