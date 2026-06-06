import { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import ConfirmModal from '../../components/common/ConfirmModal';
import api from '../../api/axiosInstance';
import { formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const emptyForm = { name: '', phone: '', email: '', address: '' };

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchCustomers = () => {
    api.get('/customers', { params: { search, page } }).then(({ data }) => {
      setCustomers(data.customers);
      setPages(data.pages);
    });
  };

  useEffect(() => {
    fetchCustomers();
  }, [search, page]);

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (customer) => {
    setEditId(customer._id);
    setForm({
      name: customer.name || '',
      phone: customer.phone || '',
      email: customer.email || '',
      address: customer.address || '',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/customers/${editId}`, form);
        toast.success('Customer updated');
      } else {
        await api.post('/customers', form);
        toast.success('Customer created');
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
      fetchCustomers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save customer');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/customers/${deleteId}`);
      setDeleteId(null);
      fetchCustomers();
      toast.success('Customer deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete customer');
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={18} /> Add Customer
        </button>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or phone..."
        className="w-full max-w-md px-3 py-2 border rounded-lg mb-4"
      />

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <h2 className="md:col-span-2 font-semibold text-gray-900">
            {editId ? 'Edit Customer' : 'New Customer'}
          </h2>
          {['name', 'phone', 'email', 'address'].map((key) => (
            <div key={key} className={key === 'address' ? 'md:col-span-2' : ''}>
              <label className="block text-sm text-gray-600 mb-1 capitalize">{key}</label>
              <input
                type={key === 'email' ? 'email' : 'text'}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                required={key === 'name' || key === 'phone'}
                placeholder={key === 'phone' ? '07... or +94...' : ''}
              />
            </div>
          ))}
          <div className="md:col-span-2 flex gap-2">
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg">
              {editId ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              onClick={() => { setShowForm(false); setEditId(null); }}
              className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Name</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Phone</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Tier</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Points</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Total Spent</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-sm">{c.phone}</td>
                <td className="px-4 py-3">
                  <Badge variant={c.tier === 'vip' ? 'warning' : 'default'}>{c.tier}</Badge>
                </td>
                <td className="px-4 py-3 text-sm">{c.loyaltyPoints}</td>
                <td className="px-4 py-3 text-sm">{formatCurrency(c.totalSpent)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(c._id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} pages={pages} onPageChange={setPage} />
      </div>

      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Customer"
        message="Delete this customer? Customers with sales cannot be deleted."
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
        confirmText="Delete"
        danger
      />
    </AdminLayout>
  );
};

export default AdminCustomers;
