import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Wallet,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  TrendingUp,
  X,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { fetchDashboardData } from '../../redux/slices/dashboardSlice';
import { formatCurrency } from '../../utils/formatters';

const PnlCalendarPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const { allTrades = [], recentTrades = [] } = useSelector((state) => state.dashboard);
  const { accounts = [] } = useSelector((state) => state.account);
  const { user } = useSelector((state) => state.auth);
  const currency = user?.preferredCurrency || 'USD';

  const trades = allTrades.length ? allTrades : recentTrades;

  // Selected date from search param or today
  const paramDate = searchParams.get('date');
  const initialDate = paramDate ? new Date(paramDate) : new Date();

  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth());
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
  const [selectedDate, setSelectedDate] = useState(initialDate);

  const [selectedAccount, setSelectedAccount] = useState('All');
  const [selectedSegment, setSelectedSegment] = useState('Stock/F&O');

  useEffect(() => {
    dispatch(fetchDashboardData());
  }, [dispatch]);

  // Handle month changes
  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentMonth(today.getMonth());
    setCurrentYear(today.getFullYear());
    setSelectedDate(today);
  };

  // Filter trades based on account and segment
  const filteredTrades = trades.filter((t) => {
    if (selectedAccount !== 'All' && (t.account !== selectedAccount && t.accountId !== selectedAccount)) {
      return false;
    }
    if (selectedSegment !== 'All' && selectedSegment !== 'Stock/F&O' && t.marketSegment !== selectedSegment) {
      return false;
    }
    return true;
  });

  // Calculate calendar days matrix
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sun

  const monthName = new Date(currentYear, currentMonth, 1).toLocaleString('default', { month: 'long' });

  // Map trades by day string "YYYY-MM-DD"
  const tradesByDay = {};
  filteredTrades.forEach((t) => {
    const d = new Date(t.tradeDate);
    const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!tradesByDay[dateKey]) {
      tradesByDay[dateKey] = [];
    }
    tradesByDay[dateKey].push(t);
  });

  // Selected date statistics or full month statistics
  const selectedDateKey = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
  const dayTrades = tradesByDay[selectedDateKey] || [];

  // Monthly stats calculation
  let monthlyProfit = 0;
  let monthlyLoss = 0;
  let monthlyProfitTrades = 0;
  let monthlyLosingTrades = 0;
  let monthlyTotalTrades = 0;

  filteredTrades.forEach((t) => {
    const tDate = new Date(t.tradeDate);
    if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
      const pnlVal = Number(t.pnl) || 0;
      monthlyTotalTrades += 1;
      if (pnlVal > 0) {
        monthlyProfit += pnlVal;
        monthlyProfitTrades += 1;
      } else if (pnlVal < 0) {
        monthlyLoss += Math.abs(pnlVal);
        monthlyLosingTrades += 1;
      }
    }
  });

  const monthlyNetPnL = monthlyProfit - monthlyLoss;
  const monthlyWinRate = monthlyTotalTrades > 0 ? (monthlyProfitTrades / monthlyTotalTrades) * 100 : 0;

  const [viewMode, setViewMode] = useState('day');

  const selectedDateFormatted = selectedDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Selected day stats calculation
  let dayProfit = 0;
  let dayLoss = 0;
  let dayProfitTrades = 0;
  let dayLosingTrades = 0;

  dayTrades.forEach((t) => {
    const pnlVal = Number(t.pnl) || 0;
    if (pnlVal > 0) {
      dayProfit += pnlVal;
      dayProfitTrades += 1;
    } else if (pnlVal < 0) {
      dayLoss += Math.abs(pnlVal);
      dayLosingTrades += 1;
    }
  });

  const dayNetPnL = dayProfit - dayLoss;
  const dayWinRate = dayTrades.length > 0 ? (dayProfitTrades / dayTrades.length) * 100 : 0;

  // Active stats based on selected view mode (Selected Day vs Entire Month)
  const activeProfit = viewMode === 'day' ? dayProfit : monthlyProfit;
  const activeLoss = viewMode === 'day' ? dayLoss : monthlyLoss;
  const activeNetPnL = viewMode === 'day' ? dayNetPnL : monthlyNetPnL;
  const activeWinRate = viewMode === 'day' ? dayWinRate : monthlyWinRate;

  return (
    <div className="flex flex-col gap-3.5 sm:gap-6 pb-20 md:pb-6 max-w-4xl mx-auto w-full font-sans antialiased px-2 sm:px-4 md:px-6">
      {/* Top Bar Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            onClick={() => navigate(-1)}
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-full bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shrink-0"
            aria-label="Go back"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <h1 className="text-sm sm:text-2xl font-black text-slate-900 tracking-tight truncate">
            P&L Calendar
          </h1>
        </div>
      </div>

      {/* Filter Dropdowns */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {/* Account Filter */}
        <div className="relative">
          <div className="flex items-center gap-1.5 sm:gap-2 bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 shadow-2xs">
            <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
              className="w-full bg-transparent text-[11px] sm:text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer truncate"
            >
              <option value="All">All Accounts</option>
              {accounts.map((acc) => (
                <option key={acc._id} value={acc._id || acc.accountName}>
                  {acc.accountName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Segment Filter */}
        <div className="relative">
          <div className="flex items-center gap-1.5 sm:gap-2 bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 shadow-2xs">
            <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 shrink-0" />
            <select
              value={selectedSegment}
              onChange={(e) => setSelectedSegment(e.target.value)}
              className="w-full bg-transparent text-[11px] sm:text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer truncate"
            >
              <option value="Stock/F&O">Stock/F&O</option>
              <option value="Crypto">Crypto</option>
              <option value="Forex">Forex</option>
              <option value="All">All Segments</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Calendar Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-3 sm:p-6 shadow-2xs flex flex-col gap-3.5 sm:gap-6">
        {/* Calendar Navigation Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={prevMonth}
            className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Month & Year Title with Green Accent Underline */}
          <div className="flex flex-col items-center">
            <h2 className="text-xs sm:text-lg font-black text-slate-800 tracking-tight">
              {monthName} {currentYear}
            </h2>
            <div className="w-6 sm:w-8 h-0.5 sm:h-1 bg-emerald-500 rounded-full mt-0.5" />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={nextMonth}
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              onClick={goToToday}
              className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-extrabold transition-all cursor-pointer border border-emerald-200/60"
            >
              Today
            </button>
          </div>
        </div>

        {/* Day Name Headers (Sun to Sat) */}
        <div className="grid grid-cols-7 gap-1 text-center font-bold text-slate-400 text-[10px] sm:text-sm">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
            <div key={idx} className="py-0.5 sm:py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Day Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {/* Empty lead cells */}
          {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-10 sm:h-16 rounded-xl sm:rounded-2xl bg-slate-50/30" />
          ))}

          {/* Month Day Cells */}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const cellDateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const dayTradesList = tradesByDay[cellDateKey] || [];
            
            let cellPnL = 0;
            dayTradesList.forEach((t) => {
              cellPnL += Number(t.pnl) || 0;
            });

            const isSelected =
              selectedDate.getDate() === dayNum &&
              selectedDate.getMonth() === currentMonth &&
              selectedDate.getFullYear() === currentYear;

            const isToday =
              new Date().getDate() === dayNum &&
              new Date().getMonth() === currentMonth &&
              new Date().getFullYear() === currentYear;

            return (
              <div
                key={dayNum}
                onClick={() => setSelectedDate(new Date(currentYear, currentMonth, dayNum))}
                className={`h-10 sm:h-16 rounded-xl sm:rounded-2xl p-1 flex flex-col justify-between items-center transition-all cursor-pointer border ${
                  isSelected
                    ? 'border-2 border-sky-400 bg-sky-50/70 shadow-2xs font-bold'
                    : isToday
                    ? 'border-emerald-400 bg-emerald-50/30 font-semibold'
                    : 'border-slate-100 bg-white hover:bg-slate-50'
                }`}
              >
                <span className={`text-[11px] sm:text-sm ${isSelected ? 'text-sky-700 font-black' : 'text-slate-800 font-bold'}`}>
                  {dayNum}
                </span>

                {/* Cell PnL display */}
                {dayTradesList.length > 0 ? (
                  <span
                    className={`text-[8px] sm:text-xs font-mono font-bold leading-none ${
                      cellPnL >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {cellPnL >= 0 ? `+${Math.round(cellPnL)}` : Math.round(cellPnL)}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary Metrics Row Header & Toggle */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] sm:text-xs font-bold text-slate-700 truncate">
            {viewMode === 'day' ? `P&L Summary (${selectedDateFormatted})` : `P&L Summary (${monthName} ${currentYear})`}
          </span>
          <div className="flex items-center gap-0.5 sm:gap-1 bg-slate-100 p-0.5 sm:p-1 rounded-lg sm:rounded-xl text-[9px] sm:text-[11px] font-semibold text-slate-600 shrink-0">
            <button
              onClick={() => setViewMode('day')}
              className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg transition-all cursor-pointer ${
                viewMode === 'day' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'hover:text-slate-900'
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg transition-all cursor-pointer ${
                viewMode === 'month' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'hover:text-slate-900'
              }`}
            >
              Month
            </button>
          </div>
        </div>

        {/* Summary Metrics Row below Calendar (2x2 on Mobile, 4 Columns on Desktop) */}
        <div className="bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl p-2 sm:p-3.5 shadow-2xs grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 text-center">
          {/* Row 1, Col 1: Profit */}
          <div className="flex flex-col items-center justify-center p-2 sm:p-2.5 bg-slate-50/80 rounded-xl border border-slate-200/70 min-w-0">
            <span className="text-emerald-600 font-mono font-black text-xs sm:text-base tracking-tight truncate w-full text-center">
              {formatCurrency(activeProfit, currency, true)}
            </span>
            <span className="text-[9px] sm:text-xs text-slate-500 font-extrabold uppercase tracking-wider mt-0.5 truncate w-full">Profit</span>
          </div>

          {/* Row 1, Col 2: Win Rate */}
          <div className="flex flex-col items-center justify-center p-2 sm:p-2.5 bg-slate-50/80 rounded-xl border border-slate-200/70 min-w-0">
            <span className="text-emerald-600 font-mono font-black text-xs sm:text-base tracking-tight truncate w-full text-center">
              {activeWinRate.toFixed(1)}%
            </span>
            <span className="text-[9px] sm:text-xs text-slate-500 font-extrabold uppercase tracking-wider mt-0.5 truncate w-full">Win Rate</span>
          </div>

          {/* Row 2, Col 1: Loss */}
          <div className="flex flex-col items-center justify-center p-2 sm:p-2.5 bg-slate-50/80 rounded-xl border border-slate-200/70 min-w-0">
            <span className="text-rose-600 font-mono font-black text-xs sm:text-base tracking-tight truncate w-full text-center">
              {formatCurrency(activeLoss, currency, true)}
            </span>
            <span className="text-[9px] sm:text-xs text-slate-500 font-extrabold uppercase tracking-wider mt-0.5 truncate w-full">Loss</span>
          </div>

          {/* Row 2, Col 2: Net P&L */}
          <div className="flex flex-col items-center justify-center p-2 sm:p-2.5 bg-slate-50/80 rounded-xl border border-slate-200/70 min-w-0">
            <span
              className={`font-mono font-black text-xs sm:text-base tracking-tight truncate w-full text-center ${
                activeNetPnL >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {formatCurrency(activeNetPnL, currency, true)}
            </span>
            <span className="text-[9px] sm:text-xs text-slate-500 font-extrabold uppercase tracking-wider mt-0.5 truncate w-full">Net P&L</span>
          </div>
        </div>
      </div>

      {/* Monthly Statistics Section */}
      <div className="flex flex-col gap-2.5 sm:gap-3">
        <h3 className="text-xs sm:text-base font-bold text-slate-800 tracking-tight">Monthly statistics</h3>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-3.5">
          {/* Card 1: Total Trades */}
          <div className="bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-2xs flex flex-col justify-between gap-1 min-w-0">
            <div className="flex items-center justify-between gap-1 w-full">
              <span className="text-sm sm:text-2xl font-black text-slate-900 font-mono">{monthlyTotalTrades}</span>
              <div className="p-1 sm:p-2 bg-emerald-50 text-emerald-600 rounded-md sm:rounded-xl shrink-0">
                <BarChart3 className="w-3 h-3 sm:w-5 sm:h-5" />
              </div>
            </div>
            <span className="text-[8.5px] sm:text-xs font-semibold text-slate-500 truncate block w-full">Total Trades</span>
          </div>

          {/* Card 2: Profit Trades */}
          <div className="bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-2xs flex flex-col justify-between gap-1 min-w-0">
            <div className="flex items-center justify-between gap-1 w-full">
              <span className="text-sm sm:text-2xl font-black text-slate-900 font-mono">{monthlyProfitTrades}</span>
              <div className="p-1 sm:p-2 bg-emerald-50 text-emerald-600 rounded-md sm:rounded-xl shrink-0">
                <ArrowUpRight className="w-3 h-3 sm:w-5 sm:h-5" />
              </div>
            </div>
            <span className="text-[8.5px] sm:text-xs font-semibold text-slate-500 truncate block w-full">Profit Trades</span>
          </div>

          {/* Card 3: Losing Trades */}
          <div className="bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-2xs flex flex-col justify-between gap-1 min-w-0">
            <div className="flex items-center justify-between gap-1 w-full">
              <span className="text-sm sm:text-2xl font-black text-slate-900 font-mono">{monthlyLosingTrades}</span>
              <div className="p-1 sm:p-2 bg-rose-50 text-rose-600 rounded-md sm:rounded-xl shrink-0">
                <ArrowDownRight className="w-3 h-3 sm:w-5 sm:h-5" />
              </div>
            </div>
            <span className="text-[8.5px] sm:text-xs font-semibold text-slate-500 truncate block w-full">Losing Trades</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PnlCalendarPage;
