import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ManagerRoute = () => {
  const { user } = useSelector((state) => state.auth);

  if (user?.role !== 'admin' && user?.role !== 'manager') {
    return <Navigate to="/pos" replace />;
  }

  return <Outlet />;
};

export default ManagerRoute;
