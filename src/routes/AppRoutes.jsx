import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';

// Route Guards
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import PublicRoute from './PublicRoute';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';

// Admin Pages
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminStrategyPage from '../pages/admin/AdminStrategyPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AdminTradesPage from '../pages/admin/AdminTradesPage';
import AdminReportsPage from '../pages/admin/AdminReportsPage';
import AdminNotificationsPage from '../pages/admin/AdminNotificationsPage';
import AdminEnrollmentPage from '../pages/admin/AdminEnrollmentPage';

// Dashboard & App Pages
import HomePage from '../pages/home/HomePage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import AddTradePage from '../pages/journal/AddTradePage';
import EditTradePage from '../pages/journal/EditTradePage';
import TradeHistoryPage from '../pages/journal/TradeHistoryPage';
import TradeDetailsPage from '../pages/journal/TradeDetailsPage';
import StrategyBuilderPage from '../pages/journal/StrategyBuilderPage';
import AddStrategyPage from '../pages/journal/AddStrategyPage';
import PnlCalendarPage from '../pages/analytics/PnlCalendarPage';
import ProfilePage from '../pages/profile/ProfilePage';
import EditProfilePage from '../pages/profile/EditProfilePage';
import ChangePasswordPage from '../pages/profile/ChangePasswordPage';
import SettingsPage from '../pages/settings/SettingsPage';
import NotificationsPage from '../pages/notifications/NotificationsPage';
import SubscriptionPage from '../pages/subscription/SubscriptionPage';

// Error Pages
import NotFoundPage from '../pages/error/NotFoundPage';
import UnauthorizedPage from '../pages/error/UnauthorizedPage';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route element={<PublicRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        </Route>
      </Route>

      {/* Protected App Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          
          {/* Trading Journal Routes */}
          <Route path="/journal/add" element={<AddTradePage />} />
          <Route path="/journal/edit/:id" element={<EditTradePage />} />
          <Route path="/journal/history" element={<TradeHistoryPage />} />
          <Route path="/journal/trade/:id" element={<TradeDetailsPage />} />
          <Route path="/journal/:id" element={<TradeDetailsPage />} />
          <Route path="/journal/strategies" element={<StrategyBuilderPage />} />
          <Route path="/strategies" element={<StrategyBuilderPage />} />
          <Route path="/journal/strategies/add" element={<AddStrategyPage />} />
          <Route path="/strategies/new" element={<AddStrategyPage />} />
          <Route path="/journal/strategies/edit/:id" element={<AddStrategyPage />} />

          {/* P&L Calendar Routes */}
          <Route path="/calendar" element={<PnlCalendarPage />} />
          <Route path="/pnl-calendar" element={<PnlCalendarPage />} />

          {/* Profile, Notifications, Subscription & Settings Routes */}
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/edit" element={<EditProfilePage />} />
          <Route path="/profile/change-password" element={<ChangePasswordPage />} />
          <Route path="/subscription" element={<SubscriptionPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/settings" element={<Navigate to="/profile" replace />} />
        </Route>
      </Route>

      {/* Dedicated Admin Protected Routes */}
      <Route element={<AdminRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/strategies" element={<AdminStrategyPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/trades" element={<AdminTradesPage />} />
          <Route path="/admin/reports/overview" element={<AdminReportsPage />} />
          <Route path="/admin/reports/pnl" element={<AdminReportsPage />} />
          <Route path="/admin/reports/stats" element={<AdminReportsPage />} />
          <Route path="/admin/reports" element={<Navigate to="/admin/reports/overview" replace />} />
          <Route path="/admin/notifications" element={<AdminNotificationsPage />} />
          <Route path="/admin/notifications/send" element={<AdminNotificationsPage />} />
          <Route path="/admin/enrollment" element={<AdminEnrollmentPage />} />
        </Route>
      </Route>

      {/* Redirect Root / to /home */}
      <Route path="/" element={<Navigate to="/home" replace />} />

      {/* Error & Fallback Routes */}
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
