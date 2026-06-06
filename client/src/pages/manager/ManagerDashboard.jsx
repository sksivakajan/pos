import { useEffect, useState } from 'react';
import ManagerLayout from '../../components/layout/ManagerLayout';
import StatCard from '../../components/common/StatCard';
import SalesChart from '../../components/reports/SalesChart';
import TopProductsChart from '../../components/reports/TopProductsChart';
import Loader from '../../components/common/Loader';
import api from '../../api/axiosInstance';
import { formatCurrency } from '../../utils/helpers';
import { DollarSign, ShoppingCart, Package, Clock } from 'lucide-react';

const ManagerDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/reports/dashboard').then(({ data }) => setData(data));
  }, []);

  if (!data) return <ManagerLayout><Loader /></ManagerLayout>;

  return (
    <ManagerLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Manager Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Today's Sales" value={formatCurrency(data.totalSales)} icon={DollarSign} color="green" />
        <StatCard title="Transactions" value={data.transactionCount} icon={ShoppingCart} color="blue" />
        <StatCard title="Items Sold" value={data.itemsSold} icon={Package} color="purple" />
        <StatCard title="Active Shifts" value={data.activeShifts} icon={Clock} color="yellow" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SalesChart data={data.last30Days} />
        <TopProductsChart data={data.topProducts} />
      </div>
    </ManagerLayout>
  );
};

export default ManagerDashboard;
