import React from 'react';
import { Clock, Sunrise, Sun, Sunset, Moon } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const SessionPerformanceCard = ({ trades = [], currency = 'INR' }) => {
  // Define the 4 Time-of-Day Sessions
  const sessionData = {
    'Morning Session': {
      name: 'Morning Session',
      label: 'Morning',
      hours: '06:00 - 12:00',
      icon: Sunrise,
      iconColor: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-[#1A2820] border-amber-200/80 dark:border-[#26382E]',
      pnl: 0,
      count: 0,
      wins: 0,
    },
    'Afternoon Session': {
      name: 'Afternoon Session',
      label: 'Afternoon',
      hours: '12:00 - 17:00',
      icon: Sun,
      iconColor: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-[#1A2820] border-sky-200/80 dark:border-[#26382E]',
      pnl: 0,
      count: 0,
      wins: 0,
    },
    'Evening Session': {
      name: 'Evening Session',
      label: 'Evening',
      hours: '17:00 - 21:00',
      icon: Sunset,
      iconColor: 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-[#1A2820] border-orange-200/80 dark:border-[#26382E]',
      pnl: 0,
      count: 0,
      wins: 0,
    },
    'Night Session': {
      name: 'Night Session',
      label: 'Night',
      hours: '21:00 - 06:00',
      icon: Moon,
      iconColor: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-[#1A2820] border-indigo-200/80 dark:border-[#26382E]',
      pnl: 0,
      count: 0,
      wins: 0,
    },
  };

  trades.forEach((trade) => {
    let sessionKey = null;

    // 1. Check explicit session string if present
    const sessionAttr = trade.tradingSession ? String(trade.tradingSession).toLowerCase() : '';
    if (sessionAttr.includes('morning') || sessionAttr.includes('asian') || sessionAttr.includes('asia')) {
      sessionKey = 'Morning Session';
    } else if (sessionAttr.includes('afternoon') || sessionAttr.includes('london') || sessionAttr.includes('noon')) {
      sessionKey = 'Afternoon Session';
    } else if (sessionAttr.includes('evening') || sessionAttr.includes('us') || sessionAttr.includes('new york')) {
      sessionKey = 'Evening Session';
    } else if (sessionAttr.includes('night')) {
      sessionKey = 'Night Session';
    }

    // 2. Parse entryTime or tradeDate hour
    if (!sessionKey) {
      let hour = null;

      if (trade.entryTime) {
        const timeStr = String(trade.entryTime).trim();
        const isPM = /pm/i.test(timeStr);
        const isAM = /am/i.test(timeStr);
        const cleanTime = timeStr.replace(/(am|pm)/i, '').trim();
        const parts = cleanTime.split(':');
        if (parts.length >= 1) {
          let h = parseInt(parts[0], 10);
          if (!isNaN(h)) {
            if (isPM && h < 12) h += 12;
            if (isAM && h === 12) h = 0;
            hour = h;
          }
        }
      }

      if (hour === null && trade.tradeDate) {
        const d = new Date(trade.tradeDate);
        if (!isNaN(d.getTime())) {
          hour = d.getHours();
        }
      }

      if (hour !== null) {
        if (hour >= 6 && hour < 12) sessionKey = 'Morning Session';
        else if (hour >= 12 && hour < 17) sessionKey = 'Afternoon Session';
        else if (hour >= 17 && hour < 21) sessionKey = 'Evening Session';
        else sessionKey = 'Night Session';
      }
    }

    // Default fallback to Morning Session
    if (!sessionKey) {
      sessionKey = 'Morning Session';
    }

    const tradePnL = Number(trade.pnl) || 0;
    sessionData[sessionKey].pnl += tradePnL;
    sessionData[sessionKey].count += 1;
    if (tradePnL > 0) {
      sessionData[sessionKey].wins += 1;
    }
  });

  const sessions = Object.values(sessionData);
  const hasData = trades.length > 0;

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl p-2.5 sm:p-6 md:p-8 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col gap-3 sm:gap-6 w-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-1.5 h-4 sm:w-2 sm:h-6 bg-emerald-500 rounded-full" />
          <h3 className="text-xs sm:text-lg md:text-xl font-bold sm:font-black text-slate-900 tracking-tight">Session Performance</h3>
        </div>
        <span className="text-[9px] sm:text-xs font-semibold sm:font-bold text-slate-500 px-2 py-0.5 sm:px-3 sm:py-1 bg-slate-100/80 rounded-full">
          Time of Day Breakdown
        </span>
      </div>

      {/* Content */}
      <div className="w-full">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center py-6 sm:py-8 text-slate-400 gap-1.5 sm:gap-2">
            <Clock className="w-6 h-6 sm:w-8 sm:h-8 stroke-[1.5] text-slate-300" />
            <span className="text-[10px] sm:text-xs font-semibold">No data available</span>
          </div>
        ) : (
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-5">
            {sessions.map((sess) => {
              const IconComp = sess.icon;
              const winRate = sess.count > 0 ? Math.round((sess.wins / sess.count) * 100) : 0;
              return (
                <div
                  key={sess.name}
                  className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50/80 dark:bg-[#151F1A] border border-slate-200/60 dark:border-[#26382E] flex flex-col justify-between gap-2 sm:gap-3 hover:border-slate-300 dark:hover:border-[#22C55E]/40 transition-all"
                >
                  {/* Top Row: Icon + Name (Stacked with Hours) */}
                  <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <div className={`p-1.5 sm:p-2 rounded-lg sm:rounded-xl border shrink-0 ${sess.iconColor}`}>
                      <IconComp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="flex flex-col min-w-0 leading-tight">
                      <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-[#F8FAFC] truncate">
                        {sess.name}
                      </span>
                      <span className="text-[9.5px] sm:text-xs text-slate-500 dark:text-[#94A3B8] font-semibold">
                        {sess.hours}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Area: PnL Value + Underneath Stats */}
                  <div className="flex flex-col gap-1 pt-2 border-t border-slate-200/60 dark:border-[#26382E] mt-0.5">
                    <span
                      className={`text-sm sm:text-base lg:text-lg font-black font-mono tracking-tight ${
                        sess.pnl > 0
                          ? 'text-emerald-600 dark:text-[#22C55E]'
                          : sess.pnl < 0
                          ? 'text-rose-600 dark:text-[#EF4444]'
                          : 'text-slate-500 dark:text-[#94A3B8]'
                      }`}
                    >
                      {formatCurrency(sess.pnl, currency, true)}
                    </span>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[9px] sm:text-xs font-extrabold px-2 py-0.5 rounded-md border whitespace-nowrap ${
                        sess.count > 0 && winRate > 0
                          ? 'bg-emerald-50 dark:bg-[#1F3D2A] text-emerald-700 dark:text-[#22C55E] border-emerald-200/60 dark:border-[#26382E]'
                          : 'bg-slate-100 dark:bg-[#151F1A] text-slate-600 dark:text-[#94A3B8] border-slate-200/60 dark:border-[#26382E]'
                      }`}>
                        {winRate}% Win
                      </span>
                      <span className="text-[9px] sm:text-xs font-bold text-slate-600 dark:text-[#94A3B8] bg-slate-100 dark:bg-[#151F1A] border border-slate-200/60 dark:border-[#26382E] px-2 py-0.5 rounded-md whitespace-nowrap">
                        {sess.count} {sess.count === 1 ? 'trade' : 'trades'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SessionPerformanceCard;
