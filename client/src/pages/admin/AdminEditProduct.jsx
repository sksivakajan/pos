import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import Loader from '../../components/common/Loader';
import ProductThumbnail from '../../components/common/ProductThumbnail';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { ImagePlus } from 'lucide-react';

const AdminEditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(null);
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get(`/products/${id}`),
    ]).then(([catRes, prodRes]) => {
      setCategories(catRes.data);
      const p = prodRes.data;
      setForm({
        name: p.name, barcode: p.barcode, description: p.description || '',
        price: p.price, costPrice: p.costPrice, category: p.category?._id || p.category,
        stock: p.stock, lowStockThreshold: p.lowStockThreshold, unit: p.unit,
      });
      setExistingImages(p.images || []);
    });
  }, [id]);

  const handleFileChange = (e) => {
    const files = [...e.target.files];
    setNewImages(files);
    setPreviews(files.map((file) => URL.createObjectURL(file)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => formData.append(k, v));
    newImages.forEach((img) => formData.append('images', img));

    try {
      await api.put(`/products/${id}`, formData);
      toast.success('Product updated');
      navigate('/admin/products');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update');
    }
  };

  if (!form) return <AdminLayout><Loader /></AdminLayout>;

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Product</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 max-w-2xl space-y-4">
        {['name', 'barcode', 'description'].map((key) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">{key}</label>
            <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required={key !== 'description'} />
          </div>
        ))}
        {['price', 'costPrice', 'stock', 'lowStockThreshold'].map((key) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">{key}</label>
            <input type="number" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required />
          </div>
        ))}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border rounded-lg">
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>

        {existingImages.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Current Image</label>
            <div className="flex gap-3">
              {existingImages.map((url, i) => (
                <ProductThumbnail key={i} src={url} name={form.name} size="md" />
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Upload New Image</label>
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
            <ImagePlus size={28} className="text-gray-400 mb-2" />
            <span className="text-sm text-gray-500">Click to choose image (JPG, PNG)</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
          {previews.length > 0 && (
            <div className="flex gap-3 mt-3">
              {previews.map((url, i) => (
                <img key={i} src={url} alt="Preview" className="w-16 h-16 rounded-lg object-cover border border-green-300" />
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg">Update</button>
          <button type="button" onClick={() => navigate('/admin/products')} className="px-6 py-2 border rounded-lg">Cancel</button>
        </div>
      </form>
    </AdminLayout>
  );
};

export default AdminEditProduct;
