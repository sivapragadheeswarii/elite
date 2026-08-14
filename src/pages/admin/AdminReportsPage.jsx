import React, { useEffect, useState, useMemo } from 'react';
import API from '../../services/api';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart as PieIcon,
  RefreshCw,
  Filter,
  Users,
  Award,
  Activity,
  Layers,
  Calendar,
  Briefcase,
  CheckCircle2,
  XCircle,
  Percent,
  ArrowLeft,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import toast from 'react-hot-toast';

const AdminReportsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [trades, setTrades] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Active Tab derived from route
  const activeTab = useMemo(() => {
    if (location.pathname.includes('/pnl')) return 'pnl';
    if (location.pathname.includes('/stats')) return 'stats';
    return 'overview';
  }, [location.pathname]);

  // Filters State
  const [dateRange, setDateRange] = useState('all'); // 'all' | '7days' | '30days' | 'month'
  const [selectedUser, setSelectedUser] = useState('all');
  const [selectedSegment, setSelectedSegment] = useState('all');
  const [selectedType, setSelectedType] = useState('all'); // 'all' | 'Buy' | 'Sell'

  const fetchAnalyticsData = async () => {
    try {
      setRefreshing(true);
      const [tradesRes, usersRes] = await Promise.all([
        API.get('/admin/trades'),
        API.get('/admin/users'),
      ]);

      if (tradesRes.data.success) {
        setTrades(tradesRes.data.trades || []);
      }
      if (usersRes.data.success) {
        setUsers(usersRes.data.users || []);
      }
    } catch (err) {
      toast.error('Failed to load reports & analytics data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  // Combined unique Users list from both Users API and Trades API
  const availableUsers = useMemo(() => {
    const userMap = new Map();
    (users || []).forEach((u) => {
      if (u && u._id) userMap.set(u._id, u);
    });
    (trades || []).forEach((t) => {
      if (t.user && t.user._id && !userMap.has(t.user._id)) {
        userMap.set(t.user._id, t.user);
      }
    });
    return Array.from(userMap.values());
  }, [users, trades]);
  const filteredTrades = useMemo(() => {
    const now = new Date();

    return trades.filter((t) => {
      // 1. Date Range Filter
      if (dateRange !== 'all') {
        const tradeDate = new Date(t.createdAt || t.tradeDate);
        if (dateRange === '7days') {
          const sevenDaysAgo = new Date(now);
          sevenDaysAgo.setDate(now.getDate() - 7);
          if (tradeDate < sevenDaysAgo) return false;
        } else if (dateRange === '30days') {
          const thirtyDaysAgo = new Date(now);
          thirtyDaysAgo.setDate(now.getDate() - 30);
          if (tradeDate < thirtyDaysAgo) return false;
        } else if (dateRange === 'month') {
          const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          if (tradeDate < firstDayOfMonth) return false;
        }
      }

      // 2. User Filter
      if (selectedUser !== 'all' && t.user?._id !== selectedUser) {
        return false;
      }

      // 3. Segment Filter
      if (selectedSegment !== 'all') {
        const seg = (t.segment || t.marketType || t.market || 'Stocks').toLowerCase();
        if (!seg.includes(selectedSegment.toLowerCase())) return false;
      }

      // 4. Trade Type Filter
      if (selectedType !== 'all' && t.tradeType?.toLowerCase() !== selectedType.toLowerCase()) {
        return false;
      }

      return true;
    });
  }, [trades, dateRange, selectedUser, selectedSegment, selectedType]);

  // Comprehensive Overall Platform Trading Statistics
  const stats = useMemo(() => {
    const totalTrades = filteredTrades.length;
    let winningTrades = 0;
    let losingTrades = 0;
    let totalProfit = 0;
    let totalLoss = 0;
    let buyCount = 0;
    let sellCount = 0;

    filteredTrades.forEach((t) => {
      const pnl = Number(t.pnl) || 0;
      if (pnl > 0) {
        winningTrades += 1;
        totalProfit += pnl;
      } else if (pnl < 0) {
        losingTrades += 1;
        totalLoss += Math.abs(pnl);
      }

      if (t.tradeType === 'Buy') buyCount += 1;
      if (t.tradeType === 'Sell') sellCount += 1;
    });

    const netPnL = totalProfit - totalLoss;
    const winRate = totalTrades > 0 ? ((winningTrades / totalTrades) * 100).toFixed(1) : 0;
    const avgPnLPerTrade = totalTrades > 0 ? (netPnL / totalTrades).toFixed(2) : 0;
    const profitFactor = totalLoss > 0 ? (totalProfit / totalLoss).toFixed(2) : totalProfit > 0 ? '∞' : '0.00';

    return {
      totalTrades,
      winningTrades,
      losingTrades,
      winRate: Number(winRate),
      totalProfit: Number(totalProfit.toFixed(2)),
      totalLoss: Number(totalLoss.toFixed(2)),
      netPnL: Number(netPnL.toFixed(2)),
      avgPnLPerTrade: Number(avgPnLPerTrade),
      profitFactor,
      buyCount,
      sellCount,
    };
  }, [filteredTrades]);

  // Chart 1: Profit & Loss Trend over Time (Daily Grouping)
  const pnlChartData = useMemo(() => {
    const map = new Map();
    const sorted = [...filteredTrades].sort(
      (a, b) => new Date(a.createdAt || a.tradeDate) - new Date(b.createdAt || b.tradeDate)
    );

    sorted.forEach((t) => {
      const dateStr = new Date(t.createdAt || t.tradeDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      const pnl = Number(t.pnl) || 0;
      if (!map.has(dateStr)) {
        map.set(dateStr, { date: dateStr, profit: 0, loss: 0, pnl: 0 });
      }
      const item = map.get(dateStr);
      item.pnl += pnl;
      if (pnl > 0) item.profit += pnl;
      if (pnl < 0) item.loss += Math.abs(pnl);
    });

    return Array.from(map.values());
  }, [filteredTrades]);

  // Chart 2: Trade Performance (Win vs Loss Distribution)
  const performanceChartData = useMemo(() => {
    return [
      { name: 'Winning Trades', value: stats.winningTrades, color: '#10B981' },
      { name: 'Losing Trades', value: stats.losingTrades, color: '#EF4444' },
    ];
  }, [stats]);

  // Chart 3: User Trading Activity (Trades count over time)
  const activityChartData = useMemo(() => {
    const map = new Map();
    const sorted = [...filteredTrades].sort(
      (a, b) => new Date(a.createdAt || a.tradeDate) - new Date(b.createdAt || b.tradeDate)
    );

    sorted.forEach((t) => {
      const dateStr = new Date(t.createdAt || t.tradeDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      if (!map.has(dateStr)) {
        map.set(dateStr, { date: dateStr, tradesCount: 0 });
      }
      map.get(dateStr).tradesCount += 1;
    });

    return Array.from(map.values());
  }, [filteredTrades]);

  // Chart 4: Buy vs Sell Distribution
  const buySellChartData = useMemo(() => {
    return [
      { name: 'Buy Trades', value: stats.buyCount, color: '#3B82F6' },
      { name: 'Sell Trades', value: stats.sellCount, color: '#F59E0B' },
    ];
  }, [stats]);

  // Top Statistics 1: Top Performing Users
  const topUsers = useMemo(() => {
    const userMap = new Map();
    filteredTrades.forEach((t) => {
      if (!t.user || !t.user._id) return;
      const uId = t.user._id;
      if (!userMap.has(uId)) {
        userMap.set(uId, {
          id: uId,
          name: t.user.name || 'Trader',
          email: t.user.email || 'N/A',
          totalTrades: 0,
          netPnL: 0,
        });
      }
      const uObj = userMap.get(uId);
      uObj.totalTrades += 1;
      uObj.netPnL += Number(t.pnl) || 0;
    });

    return Array.from(userMap.values())
      .sort((a, b) => b.netPnL - a.netPnL)
      .slice(0, 5);
  }, [filteredTrades]);

  // Top Statistics 2: Most Traded Instruments
  const topInstruments = useMemo(() => {
    const instMap = new Map();
    filteredTrades.forEach((t) => {
      if (!t.symbol) return;
      const sym = t.symbol.toUpperCase();
      if (!instMap.has(sym)) {
        instMap.set(sym, { symbol: sym, count: 0, netPnL: 0 });
      }
      const item = instMap.get(sym);
      item.count += 1;
      item.netPnL += Number(t.pnl) || 0;
    });

    return Array.from(instMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [filteredTrades]);

  // Top Statistics 3: Best Performing Segment
  const topSegments = useMemo(() => {
    const segMap = new Map();
    filteredTrades.forEach((t) => {
      const seg = t.segment || t.marketType || t.market || 'Stocks';
      if (!segMap.has(seg)) {
        segMap.set(seg, { segment: seg, count: 0, netPnL: 0 });
      }
      const item = segMap.get(seg);
      item.count += 1;
      item.netPnL += Number(t.pnl) || 0;
    });

    return Array.from(segMap.values()).sort((a, b) => b.netPnL - a.netPnL);
  }, [filteredTrades]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
        <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
          Loading Platform Analytics...
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full font-sans pb-16">
      {/* Top Banner */}
      <div className="flex flex-row items-center justify-between gap-2.5 pb-3 border-b border-slate-200/80 dark:border-[#1F3A2E]">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-1.5 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-[#0D1B15] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] flex items-center justify-center transition-all cursor-pointer shrink-0 active:scale-95 shadow-2xs"
            title="Go Back"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-700 dark:text-slate-200" />
          </button>
          <div className="flex flex-col gap-0.5 min-w-0">
            <h1 className="text-sm sm:text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight truncate">
              {activeTab === 'pnl'
                ? 'Profit & Loss Reports'
                : activeTab === 'stats'
                ? 'Trade Execution Statistics'
                : 'Platform Overview & Analytics'}
            </h1>
            <p className="text-[9.5px] sm:text-xs text-slate-500 dark:text-slate-400 leading-normal truncate">
              {activeTab === 'pnl'
                ? 'Breakdown of system profit, losses, win ratios, and trader P&L.'
                : activeTab === 'stats'
                ? 'Analysis of trade volumes, buy/sell ratios, and instruments.'
                : 'Executive dashboard summarizing platform trading volume and analytics.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchAnalyticsData}
          disabled={refreshing}
          className="px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-400 font-extrabold text-[10px] sm:text-xs flex items-center justify-center gap-1 transition-all cursor-pointer w-fit shrink-0 active:scale-95 shadow-2xs"
        >
          <RefreshCw className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Sub-Navigation Navigation Tabs */}
      <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:gap-2 border-b border-slate-200 dark:border-[#1F3A2E] pb-3 min-w-0">
        <Link
          to="/admin/reports/overview"
          className={`px-1.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[10px] sm:text-xs font-extrabold transition-all flex items-center justify-center gap-1 cursor-pointer min-w-0 ${
            activeTab === 'overview'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'bg-white dark:bg-[#07120D] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E]'
          }`}
        >
          <PieIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
          <span className="truncate">Overview</span>
        </Link>
        <Link
          to="/admin/reports/pnl"
          className={`px-1.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[10px] sm:text-xs font-extrabold transition-all flex items-center justify-center gap-1 cursor-pointer min-w-0 ${
            activeTab === 'pnl'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'bg-white dark:bg-[#07120D] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E]'
          }`}
        >
          <DollarSign className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
          <span className="hidden xs:inline truncate">Profit & Loss</span>
          <span className="xs:hidden truncate">P&L</span>
        </Link>
        <Link
          to="/admin/reports/stats"
          className={`px-1.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[10px] sm:text-xs font-extrabold transition-all flex items-center justify-center gap-1 cursor-pointer min-w-0 ${
            activeTab === 'stats'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'bg-white dark:bg-[#07120D] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E]'
          }`}
        >
          <Activity className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
          <span className="hidden xs:inline truncate">Trade Statistics</span>
          <span className="xs:hidden truncate">Stats</span>
        </Link>
      </div>

      {/* Interactive Filters Bar */}
      <div className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-lg flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 justify-between min-w-0 overflow-hidden">
        <div className="flex flex-col gap-1.5 min-w-0 w-full">
          <span className="text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Filter className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> Filters:
          </span>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 w-full min-w-0">
            {/* Date Range Filter */}
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-800 dark:text-slate-200 text-[10.5px] sm:text-xs rounded-xl px-2 py-1 font-bold focus:outline-none focus:border-emerald-500 cursor-pointer w-full min-w-0 truncate"
            >
              <option value="all">All Time</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="month">This Month</option>
            </select>

            {/* User Filter */}
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-800 dark:text-slate-200 text-[10.5px] sm:text-xs rounded-xl px-2 py-1 font-bold focus:outline-none focus:border-emerald-500 cursor-pointer w-full min-w-0 truncate"
            >
              <option value="all">All Users ({availableUsers.length})</option>
              {availableUsers.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name || 'Trader'} ({u.email || 'No email'})
                </option>
              ))}
            </select>

            {/* Segment Filter */}
            <select
              value={selectedSegment}
              onChange={(e) => setSelectedSegment(e.target.value)}
              className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-800 dark:text-slate-200 text-[10.5px] sm:text-xs rounded-xl px-2 py-1 font-bold focus:outline-none focus:border-emerald-500 cursor-pointer w-full min-w-0 truncate"
            >
              <option value="all">All Segments</option>
              <option value="Stocks">Stocks / Equity</option>
              <option value="F&O">F&O</option>
              <option value="Commodity">Commodity</option>
              <option value="Forex">Forex</option>
              <option value="Crypto">Crypto</option>
            </select>

            {/* Trade Type Filter */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-800 dark:text-slate-200 text-[10.5px] sm:text-xs rounded-xl px-2 py-1 font-bold focus:outline-none focus:border-emerald-500 cursor-pointer w-full min-w-0 truncate"
            >
              <option value="all">All Trade Types</option>
              <option value="Buy">Buy Only</option>
              <option value="Sell">Sell Only</option>
            </select>
          </div>
        </div>

        <span className="text-[10.5px] sm:text-xs font-extrabold text-emerald-600 dark:text-emerald-400 font-mono shrink-0 pt-0.5 sm:pt-0">
          {filteredTrades.length} Matching Trades
        </span>
      </div>

      {/* ========================================================================= */}
      {/* VIEW TAB 1: OVERVIEW PAGE                                                 */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="flex flex-col gap-6">
          {/* Top 4 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">Total System Trades</span>
              <h3 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white font-mono mt-1.5 truncate">{stats.totalTrades}</h3>
              <span className="text-[9.5px] sm:text-[10px] text-slate-400 mt-0.5 truncate">Executions logged</span>
            </div>

            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 truncate">
                <Percent className="w-3 h-3 text-emerald-500 shrink-0" /> Win Rate
              </span>
              <h3 className="text-lg sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1.5 truncate">{stats.winRate}%</h3>
              <span className="text-[9.5px] sm:text-[10px] text-slate-400 mt-0.5 truncate">Platform accuracy</span>
            </div>

            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">Cumulative Net P&L</span>
              <h3
                className={`text-lg sm:text-2xl font-black font-mono mt-1.5 truncate ${
                  stats.netPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
                title={stats.netPnL >= 0 ? `+₹${stats.netPnL.toLocaleString()}` : `-₹${Math.abs(stats.netPnL).toLocaleString()}`}
              >
                {stats.netPnL >= 0 ? `+₹${stats.netPnL.toLocaleString()}` : `-₹${Math.abs(stats.netPnL).toLocaleString()}`}
              </h3>
              <span className="text-[9.5px] sm:text-[10px] text-slate-400 mt-0.5 truncate">Combined result</span>
            </div>

            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">Avg P&L / Trade</span>
              <h3
                className={`text-lg sm:text-2xl font-black font-mono mt-1.5 truncate ${
                  stats.avgPnLPerTrade >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
                title={stats.avgPnLPerTrade >= 0 ? `+₹${stats.avgPnLPerTrade.toLocaleString()}` : `-₹${Math.abs(stats.avgPnLPerTrade).toLocaleString()}`}
              >
                {stats.avgPnLPerTrade >= 0 ? `+₹${stats.avgPnLPerTrade.toLocaleString()}` : `-₹${Math.abs(stats.avgPnLPerTrade).toLocaleString()}`}
              </h3>
              <span className="text-[9.5px] sm:text-[10px] text-slate-400 mt-0.5 truncate">Expectancy</span>
            </div>
          </div>

          {/* Core Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Profit & Loss Trend */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span>Platform P&L Growth Curve</span>
                </h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Daily P&L</span>
              </div>
              <div className="h-64 w-full">
                {pnlChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={pnlChartData}>
                      <defs>
                        <linearGradient id="pnlGradOv" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F3A2E" opacity={0.15} />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                      <Tooltip formatter={(val) => [`₹${val.toLocaleString()}`, 'P&L']} contentStyle={{ backgroundColor: '#07120D', borderColor: '#1F3A2E', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="pnl" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#pnlGradOv)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-xs text-slate-400">No chart data available</div>
                )}
              </div>
            </div>

            {/* Chart 2: Trading Frequency Activity */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-500" />
                  <span>Execution Volume Frequency</span>
                </h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Trades per Day</span>
              </div>
              <div className="h-64 w-full">
                {activityChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={activityChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F3A2E" opacity={0.15} />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                      <Tooltip contentStyle={{ backgroundColor: '#07120D', borderColor: '#1F3A2E', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                      <Bar dataKey="tradesCount" name="Trades Count" fill="#10B981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-xs text-slate-400">No activity data logged</div>
                )}
              </div>
            </div>
          </div>

          {/* Top Rankings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-[#1F3A2E]">
                <Award className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white">Top Performing Users</h3>
              </div>
              {topUsers.length > 0 ? (
                <div className="flex flex-col divide-y divide-slate-100 dark:divide-[#1F3A2E]">
                  {topUsers.map((u, i) => (
                    <div key={u.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold flex items-center justify-center text-[10px]">
                          #{i + 1}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">{u.name}</span>
                      </div>
                      <span className={`font-mono font-black ${u.netPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
                        {u.netPnL >= 0 ? `+₹${u.netPnL.toLocaleString()}` : `-₹${Math.abs(u.netPnL).toLocaleString()}`}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No user data</p>
              )}
            </div>

            <div className="p-5 rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-[#1F3A2E]">
                <Briefcase className="w-4 h-4 text-blue-500" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white">Most Active Instruments</h3>
              </div>
              {topInstruments.length > 0 ? (
                <div className="flex flex-col divide-y divide-slate-100 dark:divide-[#1F3A2E]">
                  {topInstruments.map((inst) => (
                    <div key={inst.symbol} className="py-2.5 flex items-center justify-between text-xs">
                      <span className="font-mono font-black text-slate-900 dark:text-white bg-slate-100 dark:bg-[#12231C] px-2 py-0.5 rounded text-[11px]">
                        {inst.symbol}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">{inst.count} Trades</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No instrument data</p>
              )}
            </div>

            <div className="p-5 rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-[#1F3A2E]">
                <Layers className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white">Top Segment P&L</h3>
              </div>
              {topSegments.length > 0 ? (
                <div className="flex flex-col divide-y divide-slate-100 dark:divide-[#1F3A2E]">
                  {topSegments.map((seg) => (
                    <div key={seg.segment} className="py-2.5 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">{seg.segment}</span>
                      <span className={`font-mono font-black ${seg.netPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
                        {seg.netPnL >= 0 ? `+₹${seg.netPnL.toLocaleString()}` : `-₹${Math.abs(seg.netPnL).toLocaleString()}`}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No segment data</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW TAB 2: PROFIT & LOSS PAGE                                            */}
      {/* ========================================================================= */}
      {activeTab === 'pnl' && (
        <div className="flex flex-col gap-6">
          {/* P&L Specific KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3.5">
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider truncate">Gross Profit</span>
              <h3 className="text-base sm:text-2xl font-black text-emerald-700 dark:text-emerald-400 font-mono mt-1.5 truncate" title={`+₹${stats.totalProfit.toLocaleString()}`}>
                +₹{stats.totalProfit.toLocaleString()}
              </h3>
              <span className="text-[9.5px] sm:text-[10px] text-emerald-600/80 mt-0.5 truncate">Total winning value</span>
            </div>

            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider truncate">Gross Loss</span>
              <h3 className="text-base sm:text-2xl font-black text-rose-700 dark:text-rose-400 font-mono mt-1.5 truncate" title={`-₹${stats.totalLoss.toLocaleString()}`}>
                -₹{stats.totalLoss.toLocaleString()}
              </h3>
              <span className="text-[9.5px] sm:text-[10px] text-rose-600/80 mt-0.5 truncate">Total loss value</span>
            </div>

            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">Net P&L Result</span>
              <h3
                className={`text-base sm:text-2xl font-black font-mono mt-1.5 truncate ${
                  stats.netPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
                title={stats.netPnL >= 0 ? `+₹${stats.netPnL.toLocaleString()}` : `-₹${Math.abs(stats.netPnL).toLocaleString()}`}
              >
                {stats.netPnL >= 0 ? `+₹${stats.netPnL.toLocaleString()}` : `-₹${Math.abs(stats.netPnL).toLocaleString()}`}
              </h3>
              <span className="text-[9.5px] sm:text-[10px] text-slate-400 mt-0.5 truncate">Net accumulated P&L</span>
            </div>

            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">Profit Factor</span>
              <h3 className="text-base sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1.5 truncate" title={stats.profitFactor}>{stats.profitFactor}</h3>
              <span className="text-[9.5px] sm:text-[10px] text-slate-400 mt-0.5 truncate">Profit / Loss ratio</span>
            </div>

            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-sm flex flex-col justify-between col-span-2 sm:col-span-1 min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">Win Rate %</span>
              <h3 className="text-base sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1.5 truncate" title={`${stats.winRate}%`}>{stats.winRate}%</h3>
              <span className="text-[9.5px] sm:text-[10px] text-slate-400 mt-0.5 truncate">Success percentage</span>
            </div>
          </div>

          {/* P&L Visualizations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* P&L Trend Curve */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl lg:col-span-2 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span>Cumulative Profit & Loss Growth</span>
                </h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase">P&L Curve</span>
              </div>
              <div className="h-72 w-full">
                {pnlChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={pnlChartData}>
                      <defs>
                        <linearGradient id="pnlGradPnL" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.5} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F3A2E" opacity={0.15} />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                      <Tooltip formatter={(val) => [`₹${val.toLocaleString()}`, 'P&L']} contentStyle={{ backgroundColor: '#07120D', borderColor: '#1F3A2E', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="pnl" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#pnlGradPnL)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-xs text-slate-400">No P&L trend data</div>
                )}
              </div>
            </div>

            {/* Win vs Loss Pie */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <PieIcon className="w-4 h-4 text-emerald-500" />
                  <span>Win / Loss Ratio</span>
                </h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Distribution</span>
              </div>
              <div className="h-72 w-full flex items-center justify-center">
                {stats.totalTrades > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={performanceChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} innerRadius={55} label>
                        {performanceChartData.map((entry, index) => (
                          <Cell key={`cell-pnl-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#07120D', borderColor: '#1F3A2E', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-xs text-slate-400">No trade records</div>
                )}
              </div>
            </div>
          </div>

          {/* Segment Breakdown & Top Performers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Segment P&L Breakdown Table */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-4">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-[#1F3A2E]">
                <Layers className="w-4 h-4 text-emerald-500" />
                <span>Market Segment P&L Breakdown</span>
              </h3>
              {topSegments.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-[10px] font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-[#1F3A2E]">
                        <th className="py-2">Segment</th>
                        <th className="py-2 text-center">Trades</th>
                        <th className="py-2 text-right">Net P&L</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#1F3A2E]">
                      {topSegments.map((s) => (
                        <tr key={s.segment} className="hover:bg-slate-50 dark:hover:bg-[#0D1B15]">
                          <td className="py-2.5 font-bold text-slate-900 dark:text-white">{s.segment}</td>
                          <td className="py-2.5 text-center font-mono text-slate-500">{s.count}</td>
                          <td className={`py-2.5 text-right font-mono font-black ${s.netPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
                            {s.netPnL >= 0 ? `+₹${s.netPnL.toLocaleString()}` : `-₹${Math.abs(s.netPnL).toLocaleString()}`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No segment data available</p>
              )}
            </div>

            {/* Top Profit Traders */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-4">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-[#1F3A2E]">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Top Profit Generating Traders</span>
              </h3>
              {topUsers.length > 0 ? (
                <div className="flex flex-col divide-y divide-slate-100 dark:divide-[#1F3A2E]">
                  {topUsers.map((u, i) => (
                    <div key={u.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 font-bold flex items-center justify-center text-[10px]">
                          #{i + 1}
                        </span>
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900 dark:text-white">{u.name}</span>
                          <span className="text-[10px] text-slate-400">{u.email}</span>
                        </div>
                      </div>
                      <span className={`font-mono font-black ${u.netPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
                        {u.netPnL >= 0 ? `+₹${u.netPnL.toLocaleString()}` : `-₹${Math.abs(u.netPnL).toLocaleString()}`}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No user P&L data</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW TAB 3: TRADE STATISTICS PAGE                                         */}
      {/* ========================================================================= */}
      {activeTab === 'stats' && (
        <div className="flex flex-col gap-6">
          {/* Trade Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3.5">
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">Total Executions</span>
              <h3 className="text-base sm:text-2xl font-black text-slate-900 dark:text-white font-mono mt-1.5 truncate" title={stats.totalTrades}>{stats.totalTrades}</h3>
              <span className="text-[9.5px] sm:text-[10px] text-slate-400 mt-0.5 truncate">Total trades count</span>
            </div>

            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/40 shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider truncate">Winning Trades</span>
              <h3 className="text-base sm:text-2xl font-black text-emerald-700 dark:text-emerald-400 font-mono mt-1.5 truncate" title={stats.winningTrades}>{stats.winningTrades}</h3>
              <span className="text-[9.5px] sm:text-[10px] text-emerald-600/80 mt-0.5 truncate">Profit trades</span>
            </div>

            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider truncate">Losing Trades</span>
              <h3 className="text-base sm:text-2xl font-black text-rose-700 dark:text-rose-400 font-mono mt-1.5 truncate" title={stats.losingTrades}>{stats.losingTrades}</h3>
              <span className="text-[9.5px] sm:text-[10px] text-rose-600/80 mt-0.5 truncate">Loss trades</span>
            </div>

            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-900/40 shadow-sm flex flex-col justify-between min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider truncate">Buy Orders</span>
              <h3 className="text-base sm:text-2xl font-black text-blue-700 dark:text-blue-400 font-mono mt-1.5 truncate" title={stats.buyCount}>{stats.buyCount}</h3>
              <span className="text-[9.5px] sm:text-[10px] text-blue-600/80 mt-0.5 truncate">Long positions</span>
            </div>

            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 shadow-sm flex flex-col justify-between col-span-2 sm:col-span-1 min-w-0 overflow-hidden">
              <span className="text-[9.5px] sm:text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider truncate">Sell Orders</span>
              <h3 className="text-base sm:text-2xl font-black text-amber-700 dark:text-amber-400 font-mono mt-1.5 truncate" title={stats.sellCount}>{stats.sellCount}</h3>
              <span className="text-[9.5px] sm:text-[10px] text-amber-600/80 mt-0.5 truncate">Short positions</span>
            </div>
          </div>

          {/* Trade Direction & Activity Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Buy vs Sell Pie */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-emerald-500" />
                  <span>Long (Buy) vs Short (Sell) Direction</span>
                </h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Ratio</span>
              </div>
              <div className="h-64 w-full flex items-center justify-center">
                {stats.totalTrades > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={buySellChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={50} label>
                        {buySellChartData.map((entry, index) => (
                          <Cell key={`cell-bs-st-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#07120D', borderColor: '#1F3A2E', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-xs text-slate-400">No directional data available</div>
                )}
              </div>
            </div>

            {/* Trading Frequency Bar Chart */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-500" />
                  <span>Daily Execution Frequency</span>
                </h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Trades Frequency</span>
              </div>
              <div className="h-64 w-full">
                {activityChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={activityChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F3A2E" opacity={0.15} />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                      <Tooltip contentStyle={{ backgroundColor: '#07120D', borderColor: '#1F3A2E', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                      <Bar dataKey="tradesCount" name="Trades Count" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-xs text-slate-400">No activity logged</div>
                )}
              </div>
            </div>
          </div>

          {/* Most Traded Instruments Table */}
          <div className="p-5 rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-4">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-[#1F3A2E]">
              <Briefcase className="w-4 h-4 text-blue-500" />
              <span>Most Traded Instruments & Performance</span>
            </h3>
            {topInstruments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-[10px] font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-[#1F3A2E]">
                      <th className="py-2.5 px-3">Symbol</th>
                      <th className="py-2.5 px-3 text-center">Trade Count</th>
                      <th className="py-2.5 px-3 text-right">Combined Net P&L</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1F3A2E]">
                    {topInstruments.map((inst) => (
                      <tr key={inst.symbol} className="hover:bg-slate-50 dark:hover:bg-[#0D1B15]">
                        <td className="py-3 px-3 font-mono font-black text-slate-900 dark:text-white">{inst.symbol}</td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-slate-700 dark:text-slate-300">{inst.count} Trades</td>
                        <td className={`py-3 px-3 text-right font-mono font-black ${inst.netPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
                          {inst.netPnL >= 0 ? `+₹${inst.netPnL.toLocaleString()}` : `-₹${Math.abs(inst.netPnL).toLocaleString()}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No instrument trade statistics</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReportsPage;
