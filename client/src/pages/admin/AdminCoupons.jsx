import { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Badge from '../../components/common/Badge';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { formatDate } from '../../utils/helpers';

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    code: '', discountType: 'percentage', discountValue: 10,
    minOrderAmount: 0, maxUses: 100, expiryDate: '',
  });

  const fetchCoupons = () => api.get('/coupons').then(({ data }) => setCoupons(data));
  useEffect(() => { fetchCoupons(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/coupons', form);
    setShowForm(false);
    fetchCoupons();
    toast.success('Coupon created');
  };

  const handleDelete = async (id) => {
    await api.delete(`/coupons/${id}`);
    fetchCoupons();
    toast.success('Coupon deleted');
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Coupons</h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg"><Plus size={18} /> Add Coupon</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="Code" className="px-3 py-2 border rounded-lg" required />
          <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="px-3 py-2 border rounded-lg">
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed (LKR)</option>
          </select>
          <input type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} placeholder="Value" className="px-3 py-2 border rounded-lg" required />
          <input type="number" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })} placeholder="Min order" className="px-3 py-2 border rounded-lg" />
          <input type="number" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: Number(e.target.value) })} placeholder="Max uses" className="px-3 py-2 border rounded-lg" />
          <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="px-3 py-2 border rounded-lg" required />
          <div className="md:col-span-3"><button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg">Create</button></div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Code</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Discount</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Min Order</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Used</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Expires</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c._id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-mono font-medium">{c.code}</td>
                <td className="px-4 py-3">{c.discountType === 'percentage' ? `${c.discountValue}%` : `LKR ${c.discountValue}`}</td>
                <td className="px-4 py-3">LKR {c.minOrderAmount}</td>
                <td className="px-4 py-3">{c.usedCount}/{c.maxUses}</td>
                <td className="px-4 py-3 text-sm">{formatDate(c.expiryDate)}</td>
                <td className="px-4 py-3"><button onClick={() => handleDelete(c._id)} className="text-red-600 text-sm">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default AdminCoupons;
