import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchMe } from './features/auth/authSlice';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PrivateRoute from './routes/PrivateRoute';
import AdminRoute from './routes/AdminRoute';
import ManagerRoute from './routes/ManagerRoute';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import POSScreen from './pages/pos/POSScreen';
import PayHereReturn from './pages/pos/PayHereReturn';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminAddProduct from './pages/admin/AdminAddProduct';
import AdminEditProduct from './pages/admin/AdminEditProduct';
import AdminCategories from './pages/admin/AdminCategories';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminSales from './pages/admin/AdminSales';
import AdminSaleDetail from './pages/admin/AdminSaleDetail';
import AdminStock from './pages/admin/AdminStock';
import AdminStockReceive from './pages/admin/AdminStockReceive';
import AdminSuppliers from './pages/admin/AdminSuppliers';
import AdminPurchaseOrders from './pages/admin/AdminPurchaseOrders';
import AdminShifts from './pages/admin/AdminShifts';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminReports from './pages/admin/AdminReports';
import AdminSettings from './pages/admin/AdminSettings';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import ManagerStock from './pages/manager/ManagerStock';
import ManagerReports from './pages/manager/ManagerReports';
import Loader from './components/common/Loader';
import { getRoleRedirect } from './utils/helpers';

const HomeRedirect = () => {
  const { user } = useSelector((state) => state.auth);
  return <Navigate to={getRoleRedirect(user?.role)} replace />;
};

function App() {
  const dispatch = useDispatch();
  const { initialized } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  if (!initialized) return <Loader fullScreen />;

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/payhere-return/:orderId" element={<PayHereReturn />} />
      <Route element={<PrivateRoute />}>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/pos" element={<POSScreen />} />
        <Route element={<ManagerRoute />}>
          <Route path="/manager" element={<ManagerDashboard />} />
          <Route path="/manager/stock" element={<ManagerStock />} />
          <Route path="/manager/reports" element={<ManagerReports />} />
        </Route>
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/products/add" element={<AdminAddProduct />} />
          <Route path="/admin/products/edit/:id" element={<AdminEditProduct />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/admin/customers" element={<AdminCustomers />} />
          <Route path="/admin/sales" element={<AdminSales />} />
          <Route path="/admin/sales/:id" element={<AdminSaleDetail />} />
          <Route path="/admin/stock" element={<AdminStock />} />
          <Route path="/admin/stock/receive" element={<AdminStockReceive />} />
          <Route path="/admin/suppliers" element={<AdminSuppliers />} />
          <Route path="/admin/purchase-orders" element={<AdminPurchaseOrders />} />
          <Route path="/admin/shifts" element={<AdminShifts />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/coupons" element={<AdminCoupons />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
