import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import api from '../../api/axiosInstance';
import { formatCurrency, formatDateTime } from '../../utils/helpers';

const AdminSales = () => {
  const [sales, setSales] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [date, setDate] = useState('');

  useEffect(() => {
    api.get('/sales', { params: { page, date: date || undefined } }).then(({ data }) => {
      setSales(data.sales);
      setPages(data.pages);
    });
  }, [page, date]);

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Sales</h1>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-2 border rounded-lg mb-4" />
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Receipt</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Date</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Cashier</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Payment</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Total</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Status</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s._id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3"><Link to={`/admin/sales/${s._id}`} className="text-blue-600 hover:underline">{s.receiptNumber}</Link></td>
                <td className="px-4 py-3 text-sm">{formatDateTime(s.createdAt)}</td>
                <td className="px-4 py-3 text-sm">{s.cashier?.name}</td>
                <td className="px-4 py-3 text-sm capitalize">{s.paymentMethod}</td>
                <td className="px-4 py-3 font-medium">{formatCurrency(s.totalAmount)}</td>
                <td className="px-4 py-3"><Badge variant={s.status === 'completed' ? 'success' : s.status === 'void' ? 'danger' : 'warning'}>{s.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} pages={pages} onPageChange={setPage} />
      </div>
    </AdminLayout>
  );
};

export default AdminSales;
