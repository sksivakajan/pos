const inputClass = 'px-3 py-2 bg-pos-bg border border-pos-border rounded-xl text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500/50';

const DiscountInput = ({ discountType, discountValue, onChange }) => (
  <div className="flex gap-2">
    <select
      value={discountType}
      onChange={(e) => onChange(e.target.value, discountValue)}
      className={inputClass}
    >
      <option value="none">No Discount</option>
      <option value="percentage">% Off</option>
      <option value="fixed">LKR Off</option>
    </select>
    {discountType !== 'none' && (
      <input
        type="number"
        min="0"
        value={discountValue}
        onChange={(e) => onChange(discountType, Number(e.target.value))}
        placeholder={discountType === 'percentage' ? '10' : '100'}
        className={`flex-1 ${inputClass}`}
      />
    )}
  </div>
);

export default DiscountInput;
