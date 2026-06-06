import { useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import api from '../../api/axiosInstance';
import { exportSalesReport, exportStockReport, exportCashierReport } from '../../utils/exportExcel';
import { generateReceiptPDF } from '../../utils/printReceipt';
import toast from 'react-hot-toast';
import { formatCurrency } from '../../utils/helpers';
import { Download, Send } from 'lucide-react';

const AdminReports = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [salesReport, setSalesReport] = useState(null);

  const fetchSalesReport = async () => {
    const { data } = await api.get('/reports/sales', { params: { startDate, endDate } });
    setSalesReport(data);
  };

  const handleExportSales = async () => {
    const { data } = await api.get('/reports/sales', { params: { startDate, endDate } });
    exportSalesReport(data.sales);
    toast.success('Sales report exported');
  };

  const handleExportStock = async () => {
    const { data } = await api.get('/reports/stock');
    exportStockReport(data.products);
    toast.success('Stock report exported');
  };

  const handleExportCashiers = async () => {
    const { data } = await api.get('/reports/cashiers', { params: { startDate, endDate } });
    exportCashierReport(data);
    toast.success('Cashier report exported');
  };

  const handleSendDailySummary = async () => {
    try {
      const { data } = await api.get('/reports/daily-summary');
      const { whatsapp, email } = data.delivery || {};

      if (whatsapp?.ok) {
        toast.success(whatsapp.note || 'Daily summary sent via WhatsApp', { duration: 6000 });
      } else if (whatsapp?.error) {
        toast.error(`WhatsApp failed: ${whatsapp.error}`, { duration: 6000 });
      }

      if (email?.ok) {
        toast.success('Daily summary sent via email');
      } else if (email?.error && email.error !== 'Email is not configured') {
        toast.error(`Email failed: ${email.error}`);
      }

      if (!whatsapp?.ok && !email?.ok) {
        toast.error('Could not send daily summary. Check Twilio sandbox & email settings.');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send daily summary');
    }
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Reports</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="flex gap-3 mb-4 md:col-span-2">
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="px-3 py-2 border rounded-lg" />
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="px-3 py-2 border rounded-lg" />
          <button onClick={fetchSalesReport} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Load Report</button>
        </div>

        <button onClick={handleExportSales} className="flex items-center gap-3 bg-white border rounded-xl p-4 hover:bg-gray-50">
          <Download className="text-blue-600" /> Export Sales (Excel)
        </button>
        <button onClick={handleExportStock} className="flex items-center gap-3 bg-white border rounded-xl p-4 hover:bg-gray-50">
          <Download className="text-green-600" /> Export Stock (Excel)
        </button>
        <button onClick={handleExportCashiers} className="flex items-center gap-3 bg-white border rounded-xl p-4 hover:bg-gray-50">
          <Download className="text-purple-600" /> Export Cashier Performance
        </button>
        <button onClick={handleSendDailySummary} className="flex items-center gap-3 bg-white border rounded-xl p-4 hover:bg-gray-50">
          <Send className="text-orange-600" /> Send Daily Summary
        </button>
      </div>

      {salesReport && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="font-semibold mb-4">Sales Summary</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div><p className="text-sm text-gray-500">Total Sales</p><p className="text-xl font-bold">{formatCurrency(salesReport.summary.totalSales)}</p></div>
            <div><p className="text-sm text-gray-500">Transactions</p><p className="text-xl font-bold">{salesReport.summary.totalTransactions}</p></div>
            <div><p className="text-sm text-gray-500">Cash</p><p className="text-xl font-bold">{formatCurrency(salesReport.summary.cashSales)}</p></div>
            <div><p className="text-sm text-gray-500">Card</p><p className="text-xl font-bold">{formatCurrency(salesReport.summary.cardSales)}</p></div>
          </div>
          <p className="text-sm text-gray-500">{salesReport.sales.length} sales records loaded</p>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminReports;
