import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Loader from '../components/common/Loader';

const ProtectedRoute = () => {
  const location = useLocation();
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);

  if (loading) {
    return <Loader fullPage label="Authenticating trading session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirect admin accounts trying to access trader pages to Admin Dashboard / Notifications
  if (user?.role === 'admin') {
    if (location.pathname.startsWith('/notifications')) {
      return <Navigate to="/admin/notifications" replace />;
    }
    const traderRoutes = ['/dashboard', '/journal', '/calendar', '/pnl-calendar', '/home'];
    const isTraderRoute = traderRoutes.some((route) => location.pathname.startsWith(route)) || location.pathname === '/';
    if (isTraderRoute) {
      return <Navigate to="/admin/dashboard" replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
