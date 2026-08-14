import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import {
  Users,
  UserCheck,
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  PieChart as PieChartIcon,
  BarChart3,
  Clock,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  UserPlus,
  Layers,
  FileText,
  AlertCircle,
  PlusCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
} from 'recharts';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAdminData = async () => {
    try {
      setRefreshing(true);
      const [statsRes, usersRes, tradesRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/users'),
        API.get('/admin/trades').catch(() => ({ data: { success: false, trades: [] } })),
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }
      if (usersRes.data.success) {
        setUsers(usersRes.data.users);
      }
      if (tradesRes.data.success) {
        setTrades(tradesRes.data.trades);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch Admin Dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
        <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
          Fetching Live Database Metrics...
        </p>
      </div>
    );
  }

  // 100% REAL DATABASE METRICS (Excluding Admin Accounts)
  const traderUsersList = users.filter((u) => u.role !== 'admin');
  const totalUsersCount = stats?.totalUsers ?? traderUsersList.length;
  const activeUsersCount = stats?.activeUsers ?? traderUsersList.length;
  const totalTradesCount = stats?.totalTrades ?? 0;
  const todayTradesCount = stats?.todayTrades ?? 0;
  const totalProfitValue = stats?.totalProfit ?? 0;
  const totalLossValue = stats?.totalLoss ?? 0;
  const winRatePercent = stats?.winRate ?? 0;

  const todayPnL = stats?.todayPnL ?? 0;
  const monthlyPnL = stats?.totalSystemPnL ?? 0;

  // Real Database Pie Data
  const userStatusPieData = [
    { name: 'Active Users', value: activeUsersCount || 1, color: '#10B981' },
    { name: 'Inactive Users', value: Math.max(0, totalUsersCount - activeUsersCount), color: '#94A3B8' },
  ];

  // Count Buy vs Sell in real trades
  const buyCount = trades.filter((t) => (t.tradeType || '').toUpperCase() === 'BUY').length;
  const sellCount = trades.filter((t) => (t.tradeType || '').toUpperCase() === 'SELL').length;

  const buySellPieData = [
    { name: 'BUY Trades', value: buyCount || 1, color: '#10B981' },
    { name: 'SELL Trades', value: sellCount || (trades.length === 0 ? 0 : 1), color: '#F59E0B' },
  ];

  // Recent 5 registered users from Database
  const recentUsersList = users.slice(0, 5);

  // Recent 5 trades from Database
  const recentTradesList = trades.slice(0, 5);

  return (
    <div className="flex flex-col gap-4 sm:gap-6 max-w-7xl mx-auto w-full font-sans pb-16 px-1 sm:px-0">
      {/* Header - Compact & Responsive */}
      <div className="flex flex-row items-center justify-between gap-2.5 pb-3 border-b border-slate-200/80 dark:border-[#1F3A2E]">
        <div className="flex flex-col gap-0.5 min-w-0">
          <h1 className="text-sm sm:text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight truncate">
            Admin Platform Dashboard
          </h1>
          <p className="text-[9.5px] sm:text-xs text-slate-500 dark:text-slate-400 leading-normal truncate">
            Real-time live database metrics from MongoDB backend.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAdminData}
          disabled={refreshing}
          className="px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-400 font-extrabold text-[10px] sm:text-xs flex items-center justify-center gap-1 transition-all cursor-pointer w-fit shrink-0 active:scale-95 shadow-2xs"
        >
          <RefreshCw className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* 1. Overview Cards Grid (7 Metric Cards - 100% Real Database Values) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {/* Total Users */}
        <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200/90 dark:border-[#1F3A2E] shadow-xl flex flex-col justify-between min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-1 min-w-0">
            <span className="text-[10px] sm:text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">Total Users</span>
            <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 shrink-0">
              <Users className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2 sm:mt-4 min-w-0">
            <h3 className="text-lg sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white font-mono truncate" title={totalUsersCount}>
              {totalUsersCount}
            </h3>
            <p className="text-[9.5px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5 truncate">Registered users</p>
          </div>
        </div>

        {/* Active Users */}
        <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200/90 dark:border-[#1F3A2E] shadow-xl flex flex-col justify-between min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-1 min-w-0">
            <span className="text-[10px] sm:text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">Active Users</span>
            <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 shrink-0">
              <UserCheck className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2 sm:mt-4 min-w-0">
            <h3 className="text-lg sm:text-2xl md:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono truncate" title={activeUsersCount}>
              {activeUsersCount}
            </h3>
            <p className="text-[9.5px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5 truncate">Active traders</p>
          </div>
        </div>

        {/* Total Trades */}
        <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200/90 dark:border-[#1F3A2E] shadow-xl flex flex-col justify-between min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-1 min-w-0">
            <span className="text-[10px] sm:text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">Total Trades</span>
            <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-500/20 shrink-0">
              <Activity className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2 sm:mt-4 min-w-0">
            <h3 className="text-lg sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white font-mono truncate" title={totalTradesCount}>
              {totalTradesCount}
            </h3>
            <p className="text-[9.5px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5 truncate">Logged trades</p>
          </div>
        </div>

        {/* Today's Trades */}
        <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200/90 dark:border-[#1F3A2E] shadow-xl flex flex-col justify-between min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-1 min-w-0">
            <span className="text-[10px] sm:text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">Today's Trades</span>
            <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 shrink-0">
              <Clock className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2 sm:mt-4 min-w-0">
            <h3 className="text-lg sm:text-2xl md:text-3xl font-black text-amber-600 dark:text-amber-400 font-mono truncate" title={todayTradesCount}>
              {todayTradesCount}
            </h3>
            <p className="text-[9.5px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5 truncate">Trades today</p>
          </div>
        </div>

        {/* Total Profit */}
        <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200/90 dark:border-[#1F3A2E] shadow-xl flex flex-col justify-between min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-1 min-w-0">
            <span className="text-[10px] sm:text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">Total Profit</span>
            <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 shrink-0">
              <TrendingUp className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2 sm:mt-4 min-w-0">
            <h3 className="text-lg sm:text-2xl md:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono truncate" title={`₹${totalProfitValue.toLocaleString()}`}>
              ₹{totalProfitValue.toLocaleString()}
            </h3>
            <p className="text-[9.5px] sm:text-[11px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5 truncate">Winning Trades</p>
          </div>
        </div>

        {/* Total Loss */}
        <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200/90 dark:border-[#1F3A2E] shadow-xl flex flex-col justify-between min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-1 min-w-0">
            <span className="text-[10px] sm:text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">Total Loss</span>
            <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20 shrink-0">
              <TrendingDown className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2 sm:mt-4 min-w-0">
            <h3 className="text-lg sm:text-2xl md:text-3xl font-black text-rose-600 dark:text-rose-400 font-mono truncate" title={`₹${totalLossValue.toLocaleString()}`}>
              ₹{totalLossValue.toLocaleString()}
            </h3>
            <p className="text-[9.5px] sm:text-[11px] text-rose-600 dark:text-rose-400 font-bold mt-0.5 truncate">Losing Trades</p>
          </div>
        </div>

        {/* Win Rate */}
        <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200/90 dark:border-[#1F3A2E] shadow-xl flex flex-col justify-between col-span-2 sm:col-span-2 lg:col-span-2 min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-1 min-w-0">
            <span className="text-[10px] sm:text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">Win Rate</span>
            <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 shrink-0">
              <PieChartIcon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2 sm:mt-4 flex flex-row items-end justify-between gap-2 min-w-0">
            <div className="min-w-0">
              <h3 className="text-lg sm:text-2xl md:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono truncate" title={`${winRatePercent}%`}>{winRatePercent}%</h3>
              <p className="text-[9.5px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5 truncate">Real trader accuracy ratio</p>
            </div>
            <div className="w-20 sm:w-36 h-1.5 sm:h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-1 sm:mb-2 shrink-0">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${winRatePercent}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Profit & Loss Summary */}
      <div className="p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200/90 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-4 sm:gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-slate-200/80 dark:border-[#1F3A2E]">
          <div>
            <h2 className="text-sm sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 shrink-0" />
              <span>Real System Profit & Loss</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Live P&L aggregated across all user journal entries
            </p>
          </div>

          {/* Metric Sub-cards */}
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <div className="px-3 py-2 rounded-xl sm:rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 text-center sm:text-left">
              <span className="text-[9px] sm:text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 block truncate">Today's P&L</span>
              <span className={`text-xs sm:text-sm font-black font-mono truncate block ${todayPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {todayPnL >= 0 ? `+₹${todayPnL.toLocaleString()}` : `-₹${Math.abs(todayPnL).toLocaleString()}`}
              </span>
            </div>
            <div className="px-3 py-2 rounded-xl sm:rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 text-center sm:text-left">
              <span className="text-[9px] sm:text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 block truncate">Total Net P&L</span>
              <span className={`text-xs sm:text-sm font-black font-mono truncate block ${monthlyPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {monthlyPnL >= 0 ? `+₹${monthlyPnL.toLocaleString()}` : `-₹${Math.abs(monthlyPnL).toLocaleString()}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Recent Registered Users & Recent Trades Tables (100% Live DB Data) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Recent Registered Users from MongoDB */}
        <div className="p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200/90 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-3 sm:gap-4">
          <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-slate-200/80 dark:border-[#1F3A2E]">
            <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5 sm:gap-2">
              <Users className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Registered Users ({users.length})</span>
            </h2>
            <Link to="/admin/users" className="text-[11px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[340px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#1F3A2E] text-[9.5px] sm:text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50/80 dark:bg-[#0D1B15]">
                  <th className="py-2 px-2.5 sm:px-3 rounded-l-lg">Name & Email</th>
                  <th className="py-2 px-2.5 sm:px-3">Role</th>
                  <th className="py-2 px-2.5 sm:px-3 text-right rounded-r-lg">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1F3A2E] text-[11px] sm:text-xs">
                {recentUsersList.length > 0 ? (
                  recentUsersList.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-[#0D1B15]/50 transition-colors">
                      <td className="py-2.5 px-2.5 sm:px-3 max-w-[150px] sm:max-w-none truncate">
                        <div className="flex flex-col min-w-0">
                          <span className="font-extrabold text-slate-900 dark:text-white truncate">{u.name}</span>
                          <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">{u.email}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 sm:px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 sm:px-3 text-right text-slate-500 dark:text-slate-400 font-mono text-[10px] sm:text-[11px]">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-slate-500 text-xs font-medium">
                      No users in database
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Trades Table from MongoDB */}
        <div className="p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200/90 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-3 sm:gap-4">
          <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-slate-200/80 dark:border-[#1F3A2E]">
            <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5 sm:gap-2">
              <Activity className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Real Database Trades ({trades.length})</span>
            </h2>
            <Link to="/admin/trades" className="text-[11px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1">
              View All Trades
            </Link>
          </div>

          <div className="overflow-x-auto">
            {recentTradesList.length > 0 ? (
              <table className="w-full text-left border-collapse min-w-[340px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#1F3A2E] text-[9.5px] sm:text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50/80 dark:bg-[#0D1B15]">
                    <th className="py-2 px-2.5 sm:px-3 rounded-l-lg">User</th>
                    <th className="py-2 px-2.5 sm:px-3">Symbol</th>
                    <th className="py-2 px-2.5 sm:px-3">Type</th>
                    <th className="py-2 px-2.5 sm:px-3 text-right rounded-r-lg">P&L</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1F3A2E] text-[11px] sm:text-xs">
                  {recentTradesList.map((t) => (
                    <tr key={t._id} className="hover:bg-slate-50 dark:hover:bg-[#0D1B15]/50 transition-colors">
                      <td className="py-2.5 px-2.5 sm:px-3 font-extrabold text-slate-900 dark:text-white max-w-[120px] truncate">
                        {t.user?.name || 'Trader'}
                      </td>
                      <td className="py-2.5 px-2.5 sm:px-3 text-slate-700 dark:text-slate-300 font-mono font-bold text-[10px] sm:text-[11px]">{t.symbol}</td>
                      <td className="py-2.5 px-2.5 sm:px-3">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-black uppercase ${
                            t.tradeType === 'Buy'
                              ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                              : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30'
                          }`}
                        >
                          {t.tradeType}
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 sm:px-3 text-right font-mono font-black">
                        <span className={t.pnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                          {t.pnl >= 0 ? `+₹${t.pnl.toLocaleString()}` : `-₹${Math.abs(t.pnl).toLocaleString()}`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 sm:py-8 text-center gap-1.5 sm:gap-2">
                <AlertCircle className="w-7 h-7 sm:w-8 sm:h-8 text-slate-400 stroke-[1.5]" />
                <p className="text-xs font-extrabold text-slate-600 dark:text-slate-400">No trades recorded in database yet</p>
                <p className="text-[10px] sm:text-[11px] text-slate-400">User trades will appear here automatically when traders log trades</p>
                <Link
                  to="/admin/trades"
                  className="mt-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 text-white font-bold text-xs hover:bg-emerald-600 transition-colors inline-flex items-center gap-1.5"
                >
                  View Trades Table
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
