import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';

import LoadingScreen from './LoadingScreen';

export default function AdminRoute() {
  const { token, user, loading, restored } = useSelector((state) => state.auth);

  if (token && (!restored || (loading && !user))) return <LoadingScreen />;
  if (!token || !user) return <Navigate to="/login" replace />;
  if (!user.admin) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}
