import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

const AdminStockReceive = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([{ productId: '', quantity: 1, costPrice: 0 }]);
  const [note, setNote] = useState('');

  useEffect(() => {
    api.get('/products', { params: { limit: 100 } }).then(({ data }) => setProducts(data.products));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/stock/receive', { items, note });
      toast.success('Stock received');
      navigate('/admin/stock');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed');
    }
  };

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    if (field === 'productId') {
      const product = products.find((p) => p._id === value);
      if (product) updated[index].costPrice = product.costPrice;
    }
    setItems(updated);
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Receive Stock (GRN)</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 max-w-2xl space-y-4">
        {items.map((item, i) => (
          <div key={i} className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="block text-sm text-gray-600 mb-1">Product</label>
              <select value={item.productId} onChange={(e) => updateItem(i, 'productId', e.target.value)} required className="w-full px-3 py-2 border rounded-lg">
                <option value="">Select product</option>
                {products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
            <div className="w-24">
              <label className="block text-sm text-gray-600 mb-1">Qty</label>
              <input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(i, 'quantity', Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div className="w-32">
              <label className="block text-sm text-gray-600 mb-1">Cost</label>
              <input type="number" value={item.costPrice} onChange={(e) => updateItem(i, 'costPrice', Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            {items.length > 1 && (
              <button type="button" onClick={() => setItems(items.filter((_, j) => j !== i))} className="text-red-500 p-2"><Trash2 size={18} /></button>
            )}
          </div>
        ))}
        <button type="button" onClick={() => setItems([...items, { productId: '', quantity: 1, costPrice: 0 }])} className="flex items-center gap-2 text-blue-600 text-sm">
          <Plus size={16} /> Add Item
        </button>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Note</label>
          <input value={note} onChange={(e) => setNote(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="GRN reference" />
        </div>
        <div className="flex gap-3">
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg">Receive Stock</button>
          <button type="button" onClick={() => navigate('/admin/stock')} className="px-6 py-2 border rounded-lg">Cancel</button>
        </div>
      </form>
    </AdminLayout>
  );
};

export default AdminStockReceive;
