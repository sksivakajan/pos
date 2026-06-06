import { useSelector, useDispatch } from 'react-redux';
import { fetchMe, logoutUser } from '../features/auth/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);

  return {
    ...auth,
    refreshUser: () => dispatch(fetchMe()),
    logout: () => dispatch(logoutUser()),
  };
};
