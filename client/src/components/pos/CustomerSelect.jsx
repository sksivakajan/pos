import { useState, useEffect, useRef } from 'react';
import api from '../../api/axiosInstance';
import { User, Plus, X, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const phoneDigits = (value) => String(value || '').replace(/\D/g, '');

const phonesMatch = (a, b) => {
  const da = phoneDigits(a).slice(-9);
  const db = phoneDigits(b).slice(-9);
  return da.length >= 9 && db.length >= 9 && da === db;
};

const CustomerSelect = ({ customer, onSelect }) => {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '' });
  const containerRef = useRef(null);

  const selectCustomer = (c) => {
    onSelect(c);
    setSearch('');
    setShowResults(false);
    setShowAdd(false);
  };

  const runSearch = async (query) => {
    if (query.length < 3) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.get('/customers', { params: { search: query, limit: 10 } });
      const customers = data.customers || [];
      setResults(customers);
      setShowResults(true);

      const exactMatch = customers.find((c) => phonesMatch(c.phone, query));
      if (exactMatch && phoneDigits(query).length >= 9) {
        selectCustomer(exactMatch);
        toast.success(`Customer selected: ${exactMatch.name}`);
      }
    } catch {
      toast.error('Could not search customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => runSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowResults(false);
        setShowAdd(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAddCustomer = async () => {
    try {
      const { data } = await api.post('/customers', newCustomer);
      selectCustomer(data);
      setNewCustomer({ name: '', phone: '' });
      toast.success('Customer added & selected');
    } catch (error) {
      const existing = error.response?.data?.customer;
      if (existing) {
        selectCustomer(existing);
        setNewCustomer({ name: '', phone: '' });
        toast.success(`Selected existing customer: ${existing.name}`);
        return;
      }
      toast.error(error.response?.data?.message || 'Failed to add customer');
    }
  };

  const openAddForm = () => {
    setNewCustomer({ name: '', phone: search });
    setShowAdd(true);
    setShowResults(false);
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
        <button type="button" onClick={() => onSelect(null)} className="text-gray-400 hover:text-white">
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="relative" ref={containerRef}>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => search.length >= 3 && setShowResults(true)}
            placeholder="Search phone or name..."
            className="w-full pl-9 pr-3 py-2 bg-pos-bg border border-pos-border rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
          />
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="px-2 py-1.5 bg-gray-600 hover:bg-gray-500 rounded text-white shrink-0"
          title="Add new customer"
        >
          <Plus size={18} />
        </button>
      </div>

      {showResults && search.length >= 3 && (
        <div className="absolute z-50 w-full mt-1 bg-gray-800 border border-gray-600 rounded-lg shadow-xl max-h-44 overflow-y-auto">
          {loading && (
            <p className="px-3 py-2 text-sm text-gray-400">Searching...</p>
          )}
          {!loading && results.length === 0 && (
            <div className="px-3 py-2">
              <p className="text-sm text-gray-400">No customer found</p>
              <button
                type="button"
                onClick={openAddForm}
                className="text-sm text-emerald-400 hover:text-emerald-300 mt-1"
              >
                + Add new customer
              </button>
            </div>
          )}
          {!loading && results.map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => {
                selectCustomer(c);
                toast.success(`Selected: ${c.name}`);
              }}
              className="w-full text-left px-3 py-2.5 hover:bg-gray-700 text-sm text-white border-b border-gray-700/50 last:border-0"
            >
              <span className="font-medium">{c.name}</span>
              <span className="text-gray-400"> — {c.phone}</span>
            </button>
          ))}
        </div>
      )}

      {showAdd && (
        <div className="absolute z-50 w-full mt-1 bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-xl">
          <input
            type="text"
            placeholder="Name"
            value={newCustomer.name}
            onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
            className="w-full px-2 py-1.5 bg-gray-900 rounded text-sm text-white mb-2 border border-gray-700"
          />
          <input
            type="text"
            placeholder="Phone (07... or +94...)"
            value={newCustomer.phone}
            onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
            className="w-full px-2 py-1.5 bg-gray-900 rounded text-sm text-white mb-2 border border-gray-700"
          />
          <div className="flex gap-2">
            <button type="button" onClick={handleAddCustomer} className="flex-1 py-1.5 bg-green-600 rounded text-sm text-white">Add</button>
            <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-1.5 bg-gray-600 rounded text-sm text-white">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerSelect;
