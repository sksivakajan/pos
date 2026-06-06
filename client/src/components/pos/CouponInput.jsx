import { useState } from 'react';
import { Tag } from 'lucide-react';

const CouponInput = ({ onApply, onClear, coupon }) => {
  const [code, setCode] = useState('');

  const handleApply = () => {
    if (!code.trim()) return;
    onApply(code.trim().toUpperCase());
    setCode('');
  };

  if (coupon) {
    return (
      <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-3 py-2.5">
        <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
          <Tag size={15} />
          <span>{coupon.code} applied</span>
        </div>
        <button type="button" onClick={onClear} className="text-red-400 text-xs hover:text-red-300 font-medium">
          Remove
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="Coupon code"
        className="flex-1 px-3 py-2 bg-pos-bg border border-pos-border rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
      />
      <button
        type="button"
        onClick={handleApply}
        className="px-4 py-2 bg-pos-surface border border-pos-border hover:border-emerald-500/50 rounded-xl text-sm text-white font-medium transition-colors"
      >
        Apply
      </button>
    </div>
  );
};

export default CouponInput;
