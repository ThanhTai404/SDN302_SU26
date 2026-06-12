import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import LoadingScreen from './LoadingScreen';

export default function ProtectedRoute() {
  const { token, user, loading, restored } = useSelector((state) => state.auth);
  const location = useLocation();

  if (token && (!restored || (loading && !user))) return <LoadingScreen />;
  if (!token || !user) return <Navigate to="/login" state={{ from: location }} replace />;

  return <Outlet />;
}
