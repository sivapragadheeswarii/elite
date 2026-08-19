import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchDashboardData } from '../../redux/slices/dashboardSlice';
import { formatCurrency } from '../../utils/formatters';

// Intelligence Center Sub-components
import ShortAnalysisGauge from '../../components/intelligence/ShortAnalysisGauge';
import BehavioralBiasCard from '../../components/intelligence/BehavioralBiasCard';
import PerformanceCurveCard from '../../components/intelligence/PerformanceCurveCard';
import RiskAndStrategyCard from '../../components/intelligence/RiskAndStrategyCard';
import LongVsShortCard from '../../components/intelligence/LongVsShortCard';
import SessionPerformanceCard from '../../components/intelligence/SessionPerformanceCard';
import TopInstrumentsCard from '../../components/intelligence/TopInstrumentsCard';
import MonthlyPnLBarChart from '../../components/intelligence/MonthlyPnLBarChart';
import PerformanceSnapshot from '../../components/dashboard/PerformanceSnapshot';
import BottomNavigation from '../../components/dashboard/BottomNavigation';
import Loader from '../../components/common/Loader';

import {
  TrendingUp,
  TrendingDown,
  Layers,
  ChevronDown,
  Calendar,
  Plus,
  Sparkles,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Briefcase,
  LineChart,
  Target,
  Zap,
} from 'lucide-react';

const DashboardPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { stats, recentTrades, allTrades = [], loading } = useSelector((state) => state.dashboard);
  const { user } = useSelector((state) => state.auth);

  // Filter States
  const [activeMarket, setActiveMarket] = useState('Stock / F&O');
  const [segmentFilter, setSegmentFilter] = useState('All');
  const [selectedYear, setSelectedYear] = useState('2026');

  useEffect(() => {
    if (user?.role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
      return;
    }
    dispatch(fetchDashboardData());
  }, [dispatch, user, navigate]);

  const activeTrades = allTrades.length > 0 ? allTrades : recentTrades;

  // Filter trades based on activeMarket, segmentFilter, and selectedYear
  const filteredTrades = useMemo(() => {
    return activeTrades.filter((t) => {
      // 1. Market Tab Filter (Stock / F&O vs Forex vs Crypto)
      const tMarket = (t.market || '').toLowerCase();
      const tSegment = (t.segment || '').toLowerCase();

      if (activeMarket === 'Forex') {
        if (tMarket !== 'forex' && tSegment !== 'forex') return false;
      } else if (activeMarket === 'Crypto') {
        if (tMarket !== 'crypto' && tSegment !== 'crypto') return false;
      } else if (activeMarket === 'Commodity') {
        if (tMarket !== 'commodity' && tSegment !== 'commodity' && tMarket !== 'mcx') return false;
      } else if (activeMarket === 'Stock / F&O' || activeMarket === 'Stock/F&O') {
        // Stock / F&O excludes forex, crypto & commodity
        if (
          tMarket === 'forex' || tSegment === 'forex' ||
          tMarket === 'crypto' || tSegment === 'crypto' ||
          tMarket === 'commodity' || tSegment === 'commodity' || tMarket === 'mcx'
        ) {
          return false;
        }
      }

      // 2. Sub-segment filter (All, Futures, Options, Equity)
      if (segmentFilter !== 'All') {
        const sf = segmentFilter.toLowerCase();
        if (sf === 'futures' && tMarket !== 'futures') return false;
        if (sf === 'options' && tMarket !== 'options') return false;
        if (sf === 'equity' && tMarket !== 'stock' && tMarket !== 'equity') return false;
      }

      return true;
    });
  }, [activeTrades, activeMarket, segmentFilter, selectedYear]);

  // Compute dynamic stats based on filteredTrades
  const displayStats = useMemo(() => {
    let overallPnL = 0;
    let overallProfit = 0;
    let overallLoss = 0;

    let todayPnL = 0;
    let todayProfit = 0;
    let todayLoss = 0;
    let todayTrades = 0;
    let todayWins = 0;
    let todayLosses = 0;

    let currentMonthPnL = 0;
    let monthProfit = 0;
    let monthLoss = 0;
    let monthTrades = 0;
    let monthWins = 0;
    let monthLosses = 0;

    let lastMonthPnL = 0;
    let lastMonthProfit = 0;
    let lastMonthLoss = 0;
    let lastMonthTrades = 0;
    let lastMonthWins = 0;
    let lastMonthLosses = 0;

    let winningTrades = 0;
    let losingTrades = 0;
    let totalTrades = filteredTrades.length;

    const todayStr = new Date().toDateString();
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonth = lastMonthDate.getMonth();
    const lastMonthYear = lastMonthDate.getFullYear();

    filteredTrades.forEach((t) => {
      const pnlVal = Number(t.pnl) || 0;
      overallPnL += pnlVal;

      if (pnlVal > 0) {
        winningTrades += 1;
        overallProfit += pnlVal;
      } else if (pnlVal < 0) {
        losingTrades += 1;
        overallLoss += Math.abs(pnlVal);
      }

      const tDate = new Date(t.tradeDate);

      // Today
      if (tDate.toDateString() === todayStr) {
        todayPnL += pnlVal;
        todayTrades += 1;
        if (pnlVal > 0) {
          todayWins += 1;
          todayProfit += pnlVal;
        } else if (pnlVal < 0) {
          todayLosses += 1;
          todayLoss += Math.abs(pnlVal);
        }
      }

      // Current Month
      if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
        currentMonthPnL += pnlVal;
        monthTrades += 1;
        if (pnlVal > 0) {
          monthWins += 1;
          monthProfit += pnlVal;
        } else if (pnlVal < 0) {
          monthLosses += 1;
          monthLoss += Math.abs(pnlVal);
        }
      }

      // Last Month
      if (tDate.getMonth() === lastMonth && tDate.getFullYear() === lastMonthYear) {
        lastMonthPnL += pnlVal;
        lastMonthTrades += 1;
        if (pnlVal > 0) {
          lastMonthWins += 1;
          lastMonthProfit += pnlVal;
        } else if (pnlVal < 0) {
          lastMonthLosses += 1;
          lastMonthLoss += Math.abs(pnlVal);
        }
      }
    });

    const winRate = totalTrades > 0 ? Number(((winningTrades / totalTrades) * 100).toFixed(1)) : 0;

    return {
      overallPnL,
      overallProfit,
      overallLoss,
      todayPnL,
      todayProfit,
      todayLoss,
      currentMonthPnL,
      monthProfit,
      monthLoss,
      lastMonthPnL,
      lastMonthProfit,
      lastMonthLoss,
      totalTrades,
      winningTrades,
      losingTrades,
      todayTrades,
      todayWins,
      todayLosses,
      monthTrades,
      monthWins,
      monthLosses,
      lastMonthTrades,
      lastMonthWins,
      lastMonthLosses,
      winRate,
    };
  }, [filteredTrades]);

  // Subscription Expiration Check (1 Year Free Trial)
  const isSubscriptionExpired = useMemo(() => {
    if (!user || user.role === 'admin') return false;
    if (user.subscriptionStatus === 'lifetime') return false;
    if (user.subscriptionStatus === 'expired') return true;

    const createdAt = user.createdAt ? new Date(user.createdAt) : new Date();
    const expiresAt = user.subscriptionExpiresAt
      ? new Date(user.subscriptionExpiresAt)
      : new Date(createdAt.getTime() + 365 * 24 * 60 * 60 * 1000);

    return new Date() > expiresAt;
  }, [user]);

  if (loading && !stats.totalTrades && recentTrades.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader label="Loading Trading Intelligence Center..." />
      </div>
    );
  }

  const currency = user?.preferredCurrency || 'USD';

  return (
    <div className="flex flex-col gap-3.5 sm:gap-6 pb-24 md:pb-8 max-w-7xl mx-auto w-full font-sans antialiased px-2 sm:px-4 md:px-6">
      {/* Expired Subscription Notice Banner */}
      {isSubscriptionExpired && (
        <div className="bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 text-white rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col min-w-0">
              <h4 className="text-sm sm:text-base font-black tracking-tight truncate">Your 1-Year Free Access Has Expired!</h4>
              <p className="text-xs text-rose-100 font-medium truncate">Please contact system administrator to renew or upgrade your subscription plan.</p>
            </div>
          </div>
          <button
            onClick={() => alert("Please contact Administrator at admin@trading.com to extend or renew your subscription.")}
            className="px-4 py-2 bg-white text-rose-600 font-extrabold text-xs rounded-xl hover:bg-rose-50 transition-colors shadow-sm shrink-0 cursor-pointer"
          >
            Upgrade to Premium
          </button>
        </div>
      )}

      {/* Top Controls: Market Tabs & Segment Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3.5">
        {/* Market Switcher Segment Tabs */}
        <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl p-1 sm:p-1.5 shadow-2xs flex items-center gap-1 sm:gap-2 flex-1">
          {[
            { label: 'Stock / F&O', icon: LineChart },
            { label: 'Forex', icon: Briefcase },
            { label: 'Crypto', icon: Activity },
            { label: 'Commodity', icon: Target },
          ].map((m) => {
            const IconComponent = m.icon;
            const isActive = activeMarket === m.label;
            return (
              <button
                key={m.label}
                onClick={() => setActiveMarket(m.label)}
                className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2.5 py-2 px-2.5 sm:py-3 sm:px-4 rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-black transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20 scale-[1.01]'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <IconComponent className={`w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Global Dropdown Filters */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="relative flex-1 sm:flex-initial">
            <select
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value)}
              className="w-full appearance-none bg-white border border-slate-200/80 hover:border-slate-300 rounded-xl sm:rounded-2xl px-3 py-2 sm:px-4 sm:py-3 pr-7 sm:pr-9 text-[11px] sm:text-sm font-extrabold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer shadow-2xs"
            >
              <option value="All">All Segments</option>
              <option value="Futures">Futures</option>
              <option value="Options">Options</option>
              <option value="Equity">Equity</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 absolute right-2.5 sm:right-3 top-2.5 sm:top-4 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* 3. Performance Snapshot (Overall, Today's & Monthly Breakdown) */}
      <PerformanceSnapshot stats={displayStats} currency={currency} />

      {/* Row 2: Short Analysis & Behavioral Bias / Long vs Short Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-6">
        <ShortAnalysisGauge stats={displayStats} currency={currency} />
        <div className="flex flex-col gap-3.5 sm:gap-6">
          <BehavioralBiasCard trades={filteredTrades} currency={currency} />
          <LongVsShortCard trades={filteredTrades} currency={currency} />
        </div>
      </div>

      {/* Row 3: Full Width Session Performance Breakdown */}
      <div className="w-full">
        <SessionPerformanceCard trades={filteredTrades} currency={currency} />
      </div>

      {/* Row 4: Combined Row: Performance Curve & Monthly P&L Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-6">
        <PerformanceCurveCard trades={filteredTrades} currency={currency} />
        <MonthlyPnLBarChart trades={filteredTrades} currency={currency} />
      </div>

      {/* Row 5: Risk Overview & Asset Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-6">
        <RiskAndStrategyCard stats={displayStats} trades={filteredTrades} />
        <TopInstrumentsCard trades={filteredTrades} currency={currency} />
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
};

export default DashboardPage;
