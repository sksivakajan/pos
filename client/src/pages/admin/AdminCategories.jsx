import { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import ConfirmModal from '../../components/common/ConfirmModal';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [newName, setNewName] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const fetchCategories = () => api.get('/categories').then(({ data }) => setCategories(data));
  useEffect(() => { fetchCategories(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', { name: newName });
      setNewName('');
      fetchCategories();
      toast.success('Category added');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async () => {
    await api.delete(`/categories/${deleteId}`);
    setDeleteId(null);
    fetchCategories();
    toast.success('Category deactivated');
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Categories</h1>
      <form onSubmit={handleAdd} className="flex gap-3 mb-6">
        <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Category name" className="flex-1 px-3 py-2 border rounded-lg" required />
        <button type="submit" className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg"><Plus size={18} /> Add</button>
      </form>
      <div className="bg-white rounded-xl shadow-sm border divide-y">
        {categories.map((cat) => (
          <div key={cat._id} className="flex items-center justify-between px-4 py-3">
            <span className="font-medium">{cat.name}</span>
            <button onClick={() => setDeleteId(cat._id)} className="text-red-500 hover:text-red-600"><Trash2 size={18} /></button>
          </div>
        ))}
      </div>
      <ConfirmModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Category" message="Deactivate this category?" confirmText="Delete" danger />
    </AdminLayout>
  );
};

export default AdminCategories;
