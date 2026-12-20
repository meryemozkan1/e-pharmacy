import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Loader from '../Loader/Loader';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isRefreshing } = useSelector((state) => state.auth);
  const location = useLocation();

  if (isRefreshing) {
    return <Loader fullHeight />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
