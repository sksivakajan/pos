import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

const AdminAddProduct = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '', barcode: '', description: '', price: '', costPrice: '',
    category: '', stock: '0', lowStockThreshold: '5', unit: 'pcs',
  });
  const [images, setImages] = useState([]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => formData.append(k, v));
    images.forEach((img) => formData.append('images', img));

    try {
      await api.post('/products', formData);
      toast.success('Product created');
      navigate('/admin/products');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create product');
    }
  };

  const fields = [
    { key: 'name', label: 'Product Name', required: true },
    { key: 'barcode', label: 'Barcode', required: true },
    { key: 'description', label: 'Description' },
    { key: 'price', label: 'Selling Price (LKR)', type: 'number', required: true },
    { key: 'costPrice', label: 'Cost Price (LKR)', type: 'number', required: true },
    { key: 'stock', label: 'Stock', type: 'number' },
    { key: 'lowStockThreshold', label: 'Low Stock Threshold', type: 'number' },
  ];

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Add Product</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 max-w-2xl space-y-4">
        {fields.map(({ key, label, type, required }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input
              type={type || 'text'}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              required={required}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        ))}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg">
            <option value="">Select category</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
          <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
            {['pcs', 'kg', 'g', 'l', 'ml'].map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Images</label>
          <input type="file" multiple accept="image/*" onChange={(e) => setImages([...e.target.files])} className="w-full" />
        </div>
        <div className="flex gap-3">
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Create Product</button>
          <button type="button" onClick={() => navigate('/admin/products')} className="px-6 py-2 border border-gray-300 rounded-lg">Cancel</button>
        </div>
      </form>
    </AdminLayout>
  );
};

export default AdminAddProduct;
