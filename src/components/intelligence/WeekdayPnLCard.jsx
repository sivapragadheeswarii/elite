import React from 'react';
import { formatCurrency } from '../../utils/formatters';

const WeekdayPnLCard = ({ trades = [], currency = 'INR' }) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Calculate day-by-day PnL
  const dayStats = days.map((day) => {
    const dayTrades = trades.filter((t) => {
      if (!t.tradeDate) return false;
      const d = new Date(t.tradeDate);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      return dayName === day;
    });
    const pnl = dayTrades.reduce((acc, curr) => acc + (curr.pnl || 0), 0);
    return { name: day, pnl, count: dayTrades.length };
  });

  // Find best day
  let bestDay = 'Mon';
  let maxPnL = 0;
  dayStats.forEach((d) => {
    if (d.pnl > maxPnL) {
      maxPnL = d.pnl;
      bestDay = d.name;
    }
  });

  return (
    <div className="bg-white border border-slate-100/90 rounded-3xl p-5 md:p-6 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-4 bg-emerald-500 rounded-full" />
            <h3 className="text-base font-bold text-slate-800 tracking-tight">Weekday PnL</h3>
          </div>
          <p className="text-xs text-slate-400 font-medium mt-0.5">Analysis based on overall trades</p>
        </div>

        <span className="px-3 py-1 bg-emerald-50 text-emerald-700 font-semibold text-xs rounded-full border border-emerald-200/60">
          Best: {bestDay} (+{formatCurrency(maxPnL, currency)})
        </span>
      </div>

      {/* Weekday Visual Cards/Bars */}
      <div className="grid grid-cols-6 gap-2 mt-2">
        {dayStats.map((d) => (
          <div
            key={d.name}
            className="flex flex-col items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-all min-h-[90px]"
          >
            <span className="text-xs font-bold text-slate-700">{d.name}</span>

            <div className="flex flex-col items-center my-1">
              <span
                className={`text-xs font-bold font-mono ${
                  d.pnl > 0
                    ? 'text-emerald-600'
                    : d.pnl < 0
                    ? 'text-rose-600'
                    : 'text-slate-400'
                }`}
              >
                {d.pnl !== 0 ? formatCurrency(d.pnl, currency, true) : '₹0.0'}
              </span>
            </div>

            <span className="text-[10px] text-slate-400 font-medium">{d.count} trades</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeekdayPnLCard;
