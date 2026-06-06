import { useState } from 'react';
import ManagerLayout from '../../components/layout/ManagerLayout';
import api from '../../api/axiosInstance';
import { exportSalesReport, exportCashierReport } from '../../utils/exportExcel';
import toast from 'react-hot-toast';
import { formatCurrency } from '../../utils/helpers';
import { Download } from 'lucide-react';

const ManagerReports = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [summary, setSummary] = useState(null);

  const loadReport = async () => {
    const { data } = await api.get('/reports/sales', { params: { startDate, endDate } });
    setSummary(data.summary);
  };

  return (
    <ManagerLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Reports</h1>
      <div className="flex gap-3 mb-6">
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="px-3 py-2 border rounded-lg" />
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="px-3 py-2 border rounded-lg" />
        <button onClick={loadReport} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Load</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <button onClick={async () => { const { data } = await api.get('/reports/sales', { params: { startDate, endDate } }); exportSalesReport(data.sales); toast.success('Exported'); }} className="flex items-center gap-3 bg-white border rounded-xl p-4 hover:bg-gray-50">
          <Download className="text-blue-600" /> Export Sales
        </button>
        <button onClick={async () => { const { data } = await api.get('/reports/cashiers', { params: { startDate, endDate } }); exportCashierReport(data); toast.success('Exported'); }} className="flex items-center gap-3 bg-white border rounded-xl p-4 hover:bg-gray-50">
          <Download className="text-purple-600" /> Export Cashier Report
        </button>
      </div>

      {summary && (
        <div className="bg-white rounded-xl shadow-sm border p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div><p className="text-sm text-gray-500">Total Sales</p><p className="text-xl font-bold">{formatCurrency(summary.totalSales)}</p></div>
          <div><p className="text-sm text-gray-500">Transactions</p><p className="text-xl font-bold">{summary.totalTransactions}</p></div>
          <div><p className="text-sm text-gray-500">Cash</p><p className="text-xl font-bold">{formatCurrency(summary.cashSales)}</p></div>
          <div><p className="text-sm text-gray-500">Card</p><p className="text-xl font-bold">{formatCurrency(summary.cardSales)}</p></div>
        </div>
      )}
    </ManagerLayout>
  );
};

export default ManagerReports;
