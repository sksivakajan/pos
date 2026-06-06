import { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';

const AdminSuppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', contactPerson: '' });

  const fetchSuppliers = () => api.get('/suppliers').then(({ data }) => setSuppliers(data));
  useEffect(() => { fetchSuppliers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/suppliers', form);
    setForm({ name: '', phone: '', email: '', address: '', contactPerson: '' });
    setShowForm(false);
    fetchSuppliers();
    toast.success('Supplier added');
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Suppliers</h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg"><Plus size={18} /> Add Supplier</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {['name', 'phone', 'email', 'address', 'contactPerson'].map((key) => (
            <div key={key}>
              <label className="block text-sm text-gray-600 mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1')}</label>
              <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required={key === 'name'} />
            </div>
          ))}
          <div className="md:col-span-2"><button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg">Save</button></div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm border divide-y">
        {suppliers.map((s) => (
          <div key={s._id} className="px-4 py-3">
            <p className="font-medium">{s.name}</p>
            <p className="text-sm text-gray-500">{s.phone} • {s.email} • {s.contactPerson}</p>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
};

export default AdminSuppliers;
