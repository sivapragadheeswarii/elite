import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardData } from '../../redux/slices/dashboardSlice';

import DashboardHeader from '../../components/dashboard/DashboardHeader';
import TotalPnLCard from '../../components/dashboard/TotalPnLCard';
import PerformanceSnapshot from '../../components/dashboard/PerformanceSnapshot';
import WeeklyPnLCard from '../../components/dashboard/WeeklyPnLCard';
import QuickActionsGrid from '../../components/dashboard/QuickActionsGrid';
import RecentActivity from '../../components/dashboard/RecentActivity';
import BottomNavigation from '../../components/dashboard/BottomNavigation';
import Loader from '../../components/common/Loader';

const HomePage = () => {
  const dispatch = useDispatch();
  const { stats, recentTrades, loading } = useSelector((state) => state.dashboard);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchDashboardData());
  }, [dispatch]);

  if (loading && !stats.totalTrades && recentTrades.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader label="Loading your home workspace..." />
      </div>
    );
  }

  const currency = user?.preferredCurrency || 'USD';

  return (
    <div className="flex flex-col gap-4 sm:gap-6 pb-24 md:pb-6 max-w-7xl mx-auto w-full font-sans antialiased px-2 sm:px-4 md:px-6">
      {/* 1. Greeting with Profile */}
      <DashboardHeader user={user} />

      {/* 2. Total P&L Summary Card */}
      <TotalPnLCard
        overallPnL={stats.overallPnL}
        todayPnL={stats.todayPnL}
        currency={currency}
        recentTrades={recentTrades}
      />

      {/* 3. Performance Snapshot (Overall Performance only) */}
      <PerformanceSnapshot stats={stats} currency={currency} showOnlyOverall={true} />

      {/* 3b. Weekly P&L Card matching Image 1 */}
      <WeeklyPnLCard currency={currency} />

      {/* 4. Quick Actions Grid (Add Trade, Journal, History, Analytics, Goals, Notes) */}
      <QuickActionsGrid />

      {/* 5. Recent Trades Activity List */}
      <RecentActivity trades={recentTrades} currency={currency} />

      {/* Mobile Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
};

export default HomePage;
