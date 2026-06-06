import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Loader from '../components/common/Loader';

const PrivateRoute = () => {
  const { user, initialized } = useSelector((state) => state.auth);

  if (!initialized) return <Loader fullScreen />;
  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
};

export default PrivateRoute;
