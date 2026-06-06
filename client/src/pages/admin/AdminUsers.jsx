import { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Badge from '../../components/common/Badge';
import ConfirmModal from '../../components/common/ConfirmModal';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'cashier', phone: '' });

  const fetchUsers = () => api.get('/users').then(({ data }) => setUsers(data));
  useEffect(() => { fetchUsers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/users', form);
    setShowForm(false);
    setForm({ name: '', email: '', password: '', role: 'cashier', phone: '' });
    fetchUsers();
    toast.success('User created');
  };

  const handleToggle = async (id) => {
    await api.put(`/users/${id}/toggle`);
    fetchUsers();
  };

  const handleDelete = async () => {
    await api.delete(`/users/${deleteId}`);
    setDeleteId(null);
    fetchUsers();
    toast.success('User deleted');
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg"><Plus size={18} /> Add User</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {['name', 'email', 'password', 'phone'].map((key) => (
            <div key={key}>
              <label className="block text-sm text-gray-600 mb-1 capitalize">{key}</label>
              <input type={key === 'password' ? 'password' : key === 'email' ? 'email' : 'text'} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full px-3 py-2 border rounded-lg" required={key !== 'phone'} />
            </div>
          ))}
          <div>
            <label className="block text-sm text-gray-600 mb-1">Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 border rounded-lg">
              <option value="cashier">Cashier</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="md:col-span-2"><button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg">Create User</button></div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Name</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Email</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Role</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Status</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3 text-sm">{u.email}</td>
                <td className="px-4 py-3"><Badge>{u.role}</Badge></td>
                <td className="px-4 py-3"><Badge variant={u.isActive ? 'success' : 'danger'}>{u.isActive ? 'Active' : 'Inactive'}</Badge></td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => handleToggle(u._id)} className="text-sm text-blue-600">Toggle</button>
                  {u.role !== 'admin' && <button onClick={() => setDeleteId(u._id)} className="text-sm text-red-600">Delete</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete User" message="Are you sure?" confirmText="Delete" danger />
    </AdminLayout>
  );
};

export default AdminUsers;
