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
      } else if (activeMarket === 'Stock / F&O' || activeMarket === 'Stock/F&O') {
        // Stock / F&O excludes forex & crypto
        if (tMarket === 'forex' || tSegment === 'forex' || tMarket === 'crypto' || tSegment === 'crypto') {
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

      // 3. Year filter
      if (selectedYear) {
        const tYear = new Date(t.tradeDate).getFullYear().toString();
        if (tYear !== selectedYear) return false;
      }

      return true;
    });
  }, [activeTrades, activeMarket, segmentFilter, selectedYear]);

  // Compute dynamic stats based on filteredTrades
  const displayStats = useMemo(() => {
    let overallPnL = 0;
    let todayPnL = 0;
    let currentMonthPnL = 0;
    let winningTrades = 0;
    let losingTrades = 0;
    let totalTrades = filteredTrades.length;

    const todayStr = new Date().toDateString();
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    filteredTrades.forEach((t) => {
      const pnlVal = Number(t.pnl) || 0;
      overallPnL += pnlVal;

      if (pnlVal > 0) winningTrades += 1;
      else if (pnlVal < 0) losingTrades += 1;

      const tDate = new Date(t.tradeDate);
      if (tDate.toDateString() === todayStr) {
        todayPnL += pnlVal;
      }
      if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
        currentMonthPnL += pnlVal;
      }
    });

    const winRate = totalTrades > 0 ? Number(((winningTrades / totalTrades) * 100).toFixed(1)) : 0;

    return {
      overallPnL,
      todayPnL,
      currentMonthPnL,
      totalTrades,
      winningTrades,
      losingTrades,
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

          <div className="relative flex-1 sm:flex-initial">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full appearance-none bg-white border border-slate-200/80 hover:border-slate-300 rounded-xl sm:rounded-2xl px-3 py-2 sm:px-4 sm:py-3 pr-7 sm:pr-9 text-[11px] sm:text-sm font-extrabold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer shadow-2xs"
            >
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 absolute right-2.5 sm:right-3 top-2.5 sm:top-4 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* 3. Executive KPI Cards Grid */}
      <div className="flex flex-nowrap overflow-x-auto gap-2 pb-1.5 scrollbar-none snap-x snap-mandatory sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-5 sm:pb-0">
        {/* Overall P&L */}
        <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl p-2 sm:p-5 md:p-6 shadow-2xs hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between min-w-[125px] w-[125px] sm:w-auto sm:min-w-0 shrink-0 sm:shrink snap-align-start">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[8.5px] sm:text-xs md:text-sm font-semibold sm:font-extrabold text-slate-500 tracking-wider uppercase truncate">Overall P&L</span>
            <div className="p-1 sm:p-2.5 rounded-md sm:rounded-xl bg-emerald-50 text-emerald-600 font-bold shrink-0">
              <DollarSign className="w-3 h-3 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-1 sm:mt-4 min-w-0">
            <span className={`text-xs sm:text-2xl lg:text-2xl xl:text-3xl font-semibold sm:font-black font-mono tracking-tight block truncate ${displayStats.overallPnL >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {formatCurrency(displayStats.overallPnL || 0, currency, true)}
            </span>
          </div>
          <div className="flex items-center gap-0.5 mt-1 pt-1 sm:mt-4 sm:pt-3 border-t border-slate-100 text-[8.5px] sm:text-xs md:text-sm font-semibold sm:font-bold text-slate-600">
            <span className="truncate">Win Rate:</span>
            <span className="font-bold sm:font-extrabold text-emerald-600 font-mono text-[9px] sm:text-sm">{displayStats.winRate || 0}%</span>
          </div>
        </div>

        {/* Total Trades */}
        <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl p-2 sm:p-5 md:p-6 shadow-2xs hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between min-w-[125px] w-[125px] sm:w-auto sm:min-w-0 shrink-0 sm:shrink snap-align-start">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[8.5px] sm:text-xs md:text-sm font-semibold sm:font-extrabold text-slate-500 tracking-wider uppercase truncate">Total Trades</span>
            <div className="p-1 sm:p-2.5 rounded-md sm:rounded-xl bg-slate-100 text-slate-700 shrink-0">
              <Layers className="w-3 h-3 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-1 sm:mt-4 min-w-0">
            <span className="text-xs sm:text-2xl lg:text-2xl xl:text-3xl font-semibold sm:font-black font-mono text-slate-900 tracking-tight block truncate">
              {displayStats.totalTrades || 0}
            </span>
          </div>
          <div className="flex items-center gap-0.5 mt-1 pt-1 sm:mt-4 sm:pt-3 border-t border-slate-100 text-[8.5px] sm:text-xs md:text-sm font-semibold sm:font-bold text-slate-600">
            <span className="text-emerald-600 font-bold sm:font-extrabold truncate">{displayStats.winningTrades || 0}W</span>
            <span>•</span>
            <span className="text-rose-500 font-bold sm:font-extrabold truncate">{displayStats.losingTrades || 0}L</span>
          </div>
        </div>

        {/* Today P&L */}
        <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl p-2 sm:p-5 md:p-6 shadow-2xs hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between min-w-[125px] w-[125px] sm:w-auto sm:min-w-0 shrink-0 sm:shrink snap-align-start">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[8.5px] sm:text-xs md:text-sm font-semibold sm:font-extrabold text-slate-500 tracking-wider uppercase truncate">Today P&L</span>
            <div className={`p-1 sm:p-2.5 rounded-md sm:rounded-xl shrink-0 ${displayStats.todayPnL >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'}`}>
              {displayStats.todayPnL >= 0 ? <ArrowUpRight className="w-3 h-3 sm:w-5 sm:h-5" /> : <ArrowDownRight className="w-3 h-3 sm:w-5 sm:h-5" />}
            </div>
          </div>
          <div className="mt-1 sm:mt-4 min-w-0">
            <span className={`text-xs sm:text-2xl lg:text-2xl xl:text-3xl font-semibold sm:font-black font-mono tracking-tight block truncate ${displayStats.todayPnL > 0 ? 'text-emerald-600' : displayStats.todayPnL < 0 ? 'text-rose-600' : 'text-slate-800'}`}>
              {formatCurrency(displayStats.todayPnL || 0, currency, true)}
            </span>
          </div>
          <div className="flex items-center gap-0.5 mt-1 pt-1 sm:mt-4 sm:pt-3 border-t border-slate-100 text-[8.5px] sm:text-xs md:text-sm font-semibold sm:font-bold text-slate-400">
            <span className="truncate">Today Net</span>
          </div>
        </div>

        {/* Current Month P&L */}
        <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl p-2 sm:p-5 md:p-6 shadow-2xs hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between min-w-[125px] w-[125px] sm:w-auto sm:min-w-0 shrink-0 sm:shrink snap-align-start">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[8.5px] sm:text-xs md:text-sm font-semibold sm:font-extrabold text-slate-500 tracking-wider uppercase truncate">Current Month</span>
            <div className={`p-1 sm:p-2.5 rounded-md sm:rounded-xl shrink-0 ${displayStats.currentMonthPnL >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'}`}>
              <Calendar className="w-3 h-3 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-1 sm:mt-4 min-w-0">
            <span className={`text-xs sm:text-2xl lg:text-2xl xl:text-3xl font-semibold sm:font-black font-mono tracking-tight block truncate ${displayStats.currentMonthPnL > 0 ? 'text-emerald-600' : displayStats.currentMonthPnL < 0 ? 'text-rose-600' : 'text-slate-800'}`}>
              {formatCurrency(displayStats.currentMonthPnL || 0, currency, true)}
            </span>
          </div>
          <div className="flex items-center gap-0.5 mt-1 pt-1 sm:mt-4 sm:pt-3 border-t border-slate-100 text-[8.5px] sm:text-xs md:text-sm font-semibold sm:font-bold text-slate-400">
            <span className="truncate">Monthly Net</span>
          </div>
        </div>
      </div>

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
