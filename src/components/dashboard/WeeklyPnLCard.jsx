import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const WeeklyPnLCard = ({ currency = 'USD' }) => {
  const navigate = useNavigate();
  const [weekOffset, setWeekOffset] = useState(0);
  const { allTrades = [], recentTrades = [] } = useSelector((state) => state.dashboard);
  const trades = allTrades.length ? allTrades : recentTrades;

  // Helper to get 7 days (Monday to Sunday) for the given offset
  const getWeekDays = (offset = 0) => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 is Sun, 1 is Mon
    const diffToMon = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    
    const monday = new Date(today);
    monday.setDate(diffToMon + offset * 7);
    monday.setHours(0, 0, 0, 0);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const days = getWeekDays(weekOffset);
  const startDate = days[0];
  const endDate = days[6];

  // Helper to format date label: e.g. "10 Aug - 16 Aug 2026"
  const formatDateRange = (start, end) => {
    const startStr = start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const endStr = end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    return `${startStr} - ${endStr}`;
  };

  // Map trades to days
  const todayStr = new Date().toDateString();
  let weekTotalPnL = 0;
  let hasWeekTrades = false;

  const dayStats = days.map((day) => {
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);

    const dayTrades = trades.filter((t) => {
      const tDate = new Date(t.tradeDate);
      return tDate >= dayStart && tDate <= dayEnd;
    });

    let dayPnL = 0;
    let tradeCount = dayTrades.length;

    dayTrades.forEach((t) => {
      dayPnL += Number(t.pnl) || 0;
    });

    if (tradeCount > 0) {
      hasWeekTrades = true;
    }

    weekTotalPnL += dayPnL;

    const dayName = day.toLocaleDateString('en-US', { weekday: 'short' });
    const dateNum = day.getDate();
    const isToday = day.toDateString() === todayStr;

    return {
      dateObj: day,
      dateNum,
      dayName,
      dayPnL,
      tradeCount,
      isToday,
      isoDate: day.toISOString().split('T')[0],
    };
  });

  const handleCardClick = (isoDate) => {
    navigate(`/calendar${isoDate ? `?date=${isoDate}` : ''}`);
  };

  return (
    <div className="-mx-4 sm:mx-0 bg-white dark:bg-[#0D1B15] border-y sm:border border-slate-200/80 dark:border-[#1F3A2E] rounded-none sm:rounded-3xl px-1.5 py-2.5 sm:p-6 md:p-8 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col gap-2 sm:gap-5 relative overflow-hidden">
      {/* Top Header */}
      <div className="flex items-center justify-between flex-wrap gap-1">
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <span className="w-1.5 sm:w-2 h-4 sm:h-6 bg-emerald-500 rounded-full inline-block" />
          <h3 className="text-xs sm:text-lg md:text-xl font-black text-slate-900 dark:text-[#F8FAFC] tracking-tight">Weekly P&L Breakdown</h3>
        </div>

        {/* Navigation Controls: < Current > */}
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setWeekOffset((prev) => prev - 1);
            }}
            className="p-1 sm:p-2 rounded-full hover:bg-slate-100 dark:hover:bg-[#12231C] text-slate-700 dark:text-[#94A3B8] transition-colors cursor-pointer"
            title="Previous Week"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setWeekOffset(0);
            }}
            className={`px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-sm font-black transition-all cursor-pointer ${
              weekOffset === 0
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-[#12231C] text-slate-700 dark:text-[#94A3B8] hover:bg-slate-200 dark:hover:bg-[#1F3A2E]'
            }`}
          >
            Current
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setWeekOffset((prev) => prev + 1);
            }}
            className="p-1 sm:p-2 rounded-full hover:bg-slate-100 dark:hover:bg-[#12231C] text-slate-700 dark:text-[#94A3B8] transition-colors cursor-pointer"
            title="Next Week"
          >
            <ChevronRight className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Date Range & Total PnL Subheader */}
      <div className="flex items-center justify-between text-[11px] sm:text-sm md:text-base font-bold text-slate-700 dark:text-[#94A3B8] flex-wrap gap-1">
        <span className="text-slate-500 dark:text-[#94A3B8] font-semibold text-[10px] sm:text-sm">{formatDateRange(startDate, endDate)}</span>
        <div className="flex items-center gap-1">
          <span className="text-slate-800 dark:text-[#F8FAFC] font-black text-[10px] sm:text-sm">PnL :</span>
          {hasWeekTrades || weekTotalPnL !== 0 ? (
            <span className={`font-mono font-black text-xs sm:text-base md:text-lg ${weekTotalPnL >= 0 ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-rose-600 dark:text-[#EF4444]'}`}>
              {formatCurrency(weekTotalPnL, currency, true)}
            </span>
          ) : (
            <span className="text-slate-400 dark:text-slate-500 font-black text-xs sm:text-base">₹--</span>
          )}
        </div>
      </div>

      {/* 7 Days Capsules Grid */}
      <div className="grid grid-cols-7 gap-0.5 sm:gap-3 mt-0.5 sm:mt-1 w-full">
        {dayStats.map((item) => {
          const hasTrade = item.tradeCount > 0;
          return (
            <div
              key={item.isoDate}
              onClick={() => handleCardClick(item.isoDate)}
              className={`flex flex-col items-center justify-between py-1.5 sm:py-3 px-0 sm:px-3 rounded-lg sm:rounded-2xl border transition-all duration-200 cursor-pointer min-h-[65px] sm:min-h-[125px] group ${
                item.isToday
                  ? 'border-2 border-sky-400 dark:border-sky-500 bg-sky-50/30 dark:bg-sky-950/20 shadow-xs'
                  : 'border-slate-200/80 dark:border-[#1F3A2E] bg-slate-50/60 dark:bg-[#12231C]/60 hover:bg-white dark:hover:bg-[#12231C] hover:border-slate-300 dark:hover:border-[#1F3A2E] hover:shadow-xs'
              }`}
            >
              {/* Day Date Number */}
              <span className={`text-[11px] sm:text-base md:text-lg font-black ${item.isToday ? 'text-sky-600 dark:text-sky-400' : 'text-slate-900 dark:text-[#F8FAFC]'}`}>
                {item.dateNum}
              </span>

              {/* Day PnL Value */}
              <div className="my-0.5 text-center w-full overflow-hidden">
                {hasTrade ? (
                  <span
                    className={`text-[9px] sm:text-xs md:text-sm font-mono font-black block truncate ${
                      item.dayPnL >= 0 ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-rose-600 dark:text-[#EF4444]'
                    }`}
                  >
                    {item.dayPnL > 0 ? '+' : ''}
                    {Math.abs(item.dayPnL) >= 1000
                      ? `${(item.dayPnL / 1000).toFixed(1)}k`
                      : item.dayPnL}
                  </span>
                ) : (
                  <span className="text-[9px] sm:text-xs text-slate-300 dark:text-slate-600 font-semibold block">--</span>
                )}
              </div>

              {/* Day Name */}
              <span className="text-[8.5px] sm:text-xs font-bold text-slate-500 dark:text-[#94A3B8] uppercase tracking-tighter sm:tracking-normal">
                {item.dayName}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeeklyPnLCard;
