import { formatCurrency } from '../../utils/helpers';

const ChangeCalculator = ({ total, cashReceived, onChange }) => {
  const change = Math.max(0, cashReceived - total);
  const quickAmounts = [total, 500, 1000, 2000, 5000].filter((v, i, arr) => arr.indexOf(v) === i);

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="text-gray-400 text-sm">Bill Total</p>
        <p className="text-2xl font-bold text-white">{formatCurrency(total)}</p>
      </div>

      <div>
        <label className="block text-sm text-gray-400 mb-1">Cash Received</label>
        <input
          type="number"
          value={cashReceived || ''}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white text-xl text-center focus:ring-2 focus:ring-green-500"
          autoFocus
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {quickAmounts.map((amount) => (
          <button
            key={amount}
            onClick={() => onChange(amount)}
            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm text-white"
          >
            {amount === total ? 'Exact' : formatCurrency(amount)}
          </button>
        ))}
      </div>

      <div className="text-center py-4 bg-green-900/30 rounded-xl border border-green-600">
        <p className="text-gray-400 text-sm">Change to Give</p>
        <p className="text-4xl font-bold text-green-400">{formatCurrency(change)}</p>
      </div>
    </div>
  );
};

export default ChangeCalculator;
