import { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import api from '../../api/axiosInstance';
import { formatCurrency } from '../../utils/helpers';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    api.get('/customers', { params: { search, page } }).then(({ data }) => {
      setCustomers(data.customers);
      setPages(data.pages);
    });
  }, [search, page]);

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Customers</h1>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or phone..." className="w-full max-w-md px-3 py-2 border rounded-lg mb-4" />
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Name</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Phone</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Tier</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Points</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Total Spent</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-sm">{c.phone}</td>
                <td className="px-4 py-3"><Badge variant={c.tier === 'vip' ? 'warning' : 'default'}>{c.tier}</Badge></td>
                <td className="px-4 py-3 text-sm">{c.loyaltyPoints}</td>
                <td className="px-4 py-3 text-sm">{formatCurrency(c.totalSpent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} pages={pages} onPageChange={setPage} />
      </div>
    </AdminLayout>
  );
};

export default AdminCustomers;
