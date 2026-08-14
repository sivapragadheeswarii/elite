import React, { useState } from 'react';
import { formatCurrency } from '../../utils/formatters';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';

const TotalPnLCard = ({ overallPnL = 0, todayPnL = 0, currency = 'USD', recentTrades = [] }) => {
  const [timeframe, setTimeframe] = useState('ALL');

  const isPositive = overallPnL >= 0;

  // Generate smooth trend data for the sparkline area chart based on trade history or mock trend
  const chartData = recentTrades.length >= 3
    ? recentTrades
        .slice()
        .reverse()
        .map((t, idx) => ({
          name: `T${idx + 1}`,
          pnl: t.pnl || 0,
        }))
    : [
        { name: 'Day 1', pnl: 450 },
        { name: 'Day 2', pnl: 1100 },
        { name: 'Day 3', pnl: 850 },
        { name: 'Day 4', pnl: 1950 },
        { name: 'Day 5', pnl: 1600 },
        { name: 'Day 6', pnl: 2800 },
        { name: 'Day 7', pnl: overallPnL || 3450 },
      ];

  const chartColor = isPositive ? '#10B981' : '#EF4444';
  const chartGradientId = isPositive ? 'pnlGreenGradient' : 'pnlRedGradient';

  return (
    <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl p-3 sm:p-5 md:p-8 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between relative overflow-hidden">
      {/* Background Accent Pill */}
      <div className={`absolute top-0 right-0 w-36 sm:w-56 h-36 sm:h-56 rounded-full blur-3xl opacity-10 pointer-events-none ${isPositive ? 'bg-emerald-500' : 'bg-rose-500'}`} />

      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <div className={`p-1 sm:p-2.5 rounded-lg sm:rounded-2xl shrink-0 ${isPositive ? 'bg-emerald-50 dark:bg-[#12231C] text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'}`}>
            <DollarSign className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[11px] sm:text-sm md:text-lg font-black text-slate-900 dark:text-[#F8FAFC] tracking-tight truncate">Total Cumulative P&L</h3>
            <p className="text-[10px] sm:text-xs md:text-sm text-slate-500 dark:text-[#94A3B8] font-semibold hidden md:block">All-time net profit & loss balance</p>
          </div>
        </div>


      </div>

      {/* Main Stat & Sparkline Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-1.5 sm:gap-6 items-center mt-1.5 sm:mt-6 z-10">
        {/* Left Side: Big PnL Display */}
        <div className="md:col-span-5 flex flex-col">
          <div className="flex items-baseline justify-between sm:justify-start gap-2">
            <span className={`text-xl sm:text-3xl md:text-5xl font-black tracking-tight font-mono ${isPositive ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-rose-600 dark:text-[#EF4444]'}`}>
              {formatCurrency(overallPnL, currency, true)}
            </span>
            <span className={`inline-flex md:hidden items-center gap-0.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${isPositive ? 'bg-emerald-50 dark:bg-[#12231C] text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-[#1F3A2E]' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/40'}`}>
              {isPositive ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
              {isPositive ? '+14.8%' : '-5.2%'}
            </span>
          </div>

          <div className="flex items-center gap-2 mt-0.5 sm:mt-3 flex-wrap">
            <span className={`hidden md:inline-flex items-center gap-1 text-xs md:text-sm font-extrabold px-3 py-1.5 rounded-full ${isPositive ? 'bg-emerald-50 dark:bg-[#12231C] text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-[#1F3A2E]' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/40'}`}>
              {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              {isPositive ? '+14.8%' : '-5.2%'}
            </span>
            <span className="text-[10px] sm:text-xs md:text-sm text-slate-500 dark:text-[#94A3B8] font-semibold flex items-center gap-1">
              Today: <strong className={`font-black ${todayPnL >= 0 ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-rose-600 dark:text-[#EF4444]'}`}>
                {formatCurrency(todayPnL, currency, true)}
              </strong>
            </span>
          </div>
        </div>

        {/* Right Side: Recharts Smooth Area Trend Chart (Desktop Only) */}
        <div className="hidden md:block md:col-span-7 h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
              <defs>
                <linearGradient id={chartGradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColor} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={chartColor} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] text-slate-900 dark:text-[#F8FAFC] text-xs md:text-sm px-3 py-1.5 rounded-xl shadow-xl font-mono font-bold">
                        {formatCurrency(payload[0].value, currency, true)}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="pnl"
                stroke={chartColor}
                strokeWidth={2.5}
                fillOpacity={1}
                fill={`url(#${chartGradientId})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default TotalPnLCard;
