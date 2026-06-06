import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import { User, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

const CustomerSelect = ({ customer, onSelect }) => {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '' });

  useEffect(() => {
    if (search.length >= 3) {
      api.get('/customers', { params: { search } }).then(({ data }) => {
        setResults(data.customers || []);
        setShowResults(true);
      });
    } else {
      setResults([]);
      setShowResults(false);
    }
  }, [search]);

  const handleAddCustomer = async () => {
    try {
      const { data } = await api.post('/customers', newCustomer);
      onSelect(data);
      setShowAdd(false);
      setSearch('');
      toast.success('Customer added');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add customer');
    }
  };

  if (customer) {
    return (
      <div className="flex items-center justify-between bg-blue-500/10 border border-blue-500/25 rounded-xl px-3 py-2.5">
        <div className="flex items-center gap-2">
          <User size={16} className="text-blue-400" />
          <div>
            <p className="text-sm text-white font-medium">{customer.name}</p>
            <p className="text-xs text-gray-400">{customer.phone} • {customer.tier} • {customer.loyaltyPoints} pts</p>
          </div>
        </div>
        <button onClick={() => onSelect(null)} className="text-gray-400 hover:text-white">
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="flex gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Customer phone..."
          className="flex-1 px-3 py-2 bg-pos-bg border border-pos-border rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
        />
        <button
          onClick={() => setShowAdd(true)}
          className="px-2 py-1.5 bg-gray-600 hover:bg-gray-500 rounded text-white"
          title="Add new customer"
        >
          <Plus size={18} />
        </button>
      </div>

      {showResults && results.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-gray-700 border border-gray-600 rounded-lg shadow-lg max-h-40 overflow-y-auto">
          {results.map((c) => (
            <button
              key={c._id}
              onClick={() => { onSelect(c); setSearch(''); setShowResults(false); }}
              className="w-full text-left px-3 py-2 hover:bg-gray-600 text-sm text-white"
            >
              {c.name} — {c.phone}
            </button>
          ))}
        </div>
      )}

      {showAdd && (
        <div className="absolute z-20 w-full mt-1 bg-gray-700 border border-gray-600 rounded-lg p-3 shadow-lg">
          <input
            type="text"
            placeholder="Name"
            value={newCustomer.name}
            onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
            className="w-full px-2 py-1.5 bg-gray-800 rounded text-sm text-white mb-2"
          />
          <input
            type="text"
            placeholder="Phone"
            value={newCustomer.phone}
            onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
            className="w-full px-2 py-1.5 bg-gray-800 rounded text-sm text-white mb-2"
          />
          <div className="flex gap-2">
            <button onClick={handleAddCustomer} className="flex-1 py-1.5 bg-green-600 rounded text-sm text-white">Add</button>
            <button onClick={() => setShowAdd(false)} className="flex-1 py-1.5 bg-gray-600 rounded text-sm text-white">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerSelect;
