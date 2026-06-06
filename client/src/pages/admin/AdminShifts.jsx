import { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import api from '../../api/axiosInstance';
import { formatCurrency, formatDateTime } from '../../utils/helpers';

const AdminShifts = () => {
  const [shifts, setShifts] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    api.get('/shifts', { params: { page } }).then(({ data }) => {
      setShifts(data.shifts);
      setPages(data.pages);
    });
  }, [page]);

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Shifts</h1>
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Cashier</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Opened</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Closed</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Sales</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Transactions</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Status</th>
            </tr>
          </thead>
          <tbody>
            {shifts.map((s) => (
              <tr key={s._id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{s.cashier?.name}</td>
                <td className="px-4 py-3 text-sm">{formatDateTime(s.openedAt)}</td>
                <td className="px-4 py-3 text-sm">{s.closedAt ? formatDateTime(s.closedAt) : '-'}</td>
                <td className="px-4 py-3">{formatCurrency(s.totalSales)}</td>
                <td className="px-4 py-3">{s.totalTransactions}</td>
                <td className="px-4 py-3"><Badge variant={s.status === 'open' ? 'success' : 'default'}>{s.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} pages={pages} onPageChange={setPage} />
      </div>
    </AdminLayout>
  );
};

export default AdminShifts;
