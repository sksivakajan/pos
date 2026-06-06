import { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import StatCard from '../../components/common/StatCard';
import SalesChart from '../../components/reports/SalesChart';
import HourlyHeatmap from '../../components/reports/HourlyHeatmap';
import TopProductsChart from '../../components/reports/TopProductsChart';
import Loader from '../../components/common/Loader';
import api from '../../api/axiosInstance';
import { formatCurrency } from '../../utils/helpers';
import { DollarSign, ShoppingCart, Package, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/dashboard').then(({ data }) => {
      setData(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <AdminLayout><Loader /></AdminLayout>;

  const paymentData = data?.paymentBreakdown
    ? Object.entries(data.paymentBreakdown).filter(([, v]) => v > 0).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Today's Sales" value={formatCurrency(data.totalSales)} icon={DollarSign} color="green" />
        <StatCard title="Transactions" value={data.transactionCount} icon={ShoppingCart} color="blue" />
        <StatCard title="Items Sold" value={data.itemsSold} icon={Package} color="purple" />
        <StatCard title="Active Shifts" value={data.activeShifts} icon={Clock} color="yellow" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <SalesChart data={data.last30Days} />
        <TopProductsChart data={data.topProducts} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HourlyHeatmap data={data.hourlyBreakdown} />
        {paymentData.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <h3 className="text-sm font-medium text-gray-500 mb-4">Payment Methods</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={paymentData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {paymentData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
