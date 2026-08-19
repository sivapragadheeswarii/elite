import React, { useMemo } from 'react';
import { formatCurrency } from '../../utils/formatters';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';

const TotalPnLCard = ({ overallPnL = 0, todayPnL = 0, currency = 'USD', recentTrades = [] }) => {
  const isPositive = overallPnL >= 0;

  // Compute dynamic percentage badge display
  const displayPercentage = useMemo(() => {
    if (!overallPnL || overallPnL === 0) return '0.0%';
    const prevBalance = overallPnL - todayPnL;
    if (prevBalance === 0) return overallPnL > 0 ? '+100.0%' : '-100.0%';
    const pct = ((todayPnL / Math.abs(prevBalance)) * 100).toFixed(1);
    return Number(pct) >= 0 ? `+${pct}%` : `${pct}%`;
  }, [overallPnL, todayPnL]);

  // Compute dynamic cumulative trend sparkline data based on trade history
  const chartData = useMemo(() => {
    if (recentTrades && recentTrades.length > 0) {
      let cumulative = 0;
      const points = recentTrades
        .slice()
        .reverse()
        .map((t, idx) => {
          cumulative += Number(t.pnl) || 0;
          return {
            name: `T${idx + 1}`,
            pnl: cumulative,
          };
        });

      // If only 1 trade exists, prepend baseline starting point (0) so Recharts draws a smooth line & fill!
      if (points.length === 1) {
        return [
          { name: 'Start', pnl: 0 },
          points[0],
        ];
      }

      return points;
    }
    // Flat baseline when no trades recorded yet
    return [
      { name: 'Day 1', pnl: 0 },
      { name: 'Day 2', pnl: 0 },
      { name: 'Day 3', pnl: 0 },
      { name: 'Day 4', pnl: 0 },
      { name: 'Day 5', pnl: 0 },
    ];
  }, [recentTrades]);

  const chartColor = isPositive ? '#10B981' : '#EF4444';
  const chartGradientId = isPositive ? 'pnlGreenGradient' : 'pnlRedGradient';

  return (
    <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-5 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between relative overflow-hidden">
      {/* Background Accent Pill */}
      <div className={`absolute top-0 right-0 w-36 sm:w-44 h-36 sm:h-44 rounded-full blur-3xl opacity-10 pointer-events-none ${isPositive ? 'bg-emerald-500' : 'bg-rose-500'}`} />

      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <div className={`p-1.5 sm:p-2 rounded-lg sm:rounded-xl shrink-0 ${isPositive ? 'bg-emerald-50 dark:bg-[#12231C] text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'}`}>
            <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-[#F8FAFC] tracking-tight truncate">Total Cumulative P&L</h3>
            <p className="text-[10px] sm:text-xs text-slate-500 dark:text-[#94A3B8] font-medium hidden sm:block">All-time net profit & loss balance</p>
          </div>
        </div>
      </div>

      {/* Main Stat & Sparkline Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 sm:gap-4 items-center mt-2 sm:mt-3 z-10">
        {/* Left Side: Big PnL Display */}
        <div className="md:col-span-5 flex flex-col justify-center">
          <div className="flex items-baseline justify-between sm:justify-start gap-2">
            <span className={`text-xl sm:text-2xl md:text-3xl font-black tracking-tight font-mono ${overallPnL > 0 ? 'text-emerald-600 dark:text-[#22C55E]' : overallPnL < 0 ? 'text-rose-600 dark:text-[#EF4444]' : 'text-slate-800 dark:text-[#F8FAFC]'}`}>
              {formatCurrency(overallPnL, currency, true)}
            </span>
            <span className={`inline-flex md:hidden items-center gap-0.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${isPositive ? 'bg-emerald-50 dark:bg-[#12231C] text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-[#1F3A2E]' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/40'}`}>
              {isPositive ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
              {displayPercentage}
            </span>
          </div>

          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={`hidden md:inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full ${isPositive ? 'bg-emerald-50 dark:bg-[#12231C] text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-[#1F3A2E]' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/40'}`}>
              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {displayPercentage}
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-[#94A3B8] font-semibold flex items-center gap-1">
              Today: <strong className={`font-black ${todayPnL > 0 ? 'text-emerald-600 dark:text-[#22C55E]' : todayPnL < 0 ? 'text-rose-600 dark:text-[#EF4444]' : 'text-slate-700 dark:text-slate-300'}`}>
                {formatCurrency(todayPnL, currency, true)}
              </strong>
            </span>
          </div>
        </div>

        {/* Right Side: Recharts Smooth Area Trend Chart (Desktop Only) */}
        <div className="hidden md:block md:col-span-7 h-16 sm:h-20 w-full">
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
                      <div className="bg-white dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] text-slate-900 dark:text-[#F8FAFC] text-xs px-2.5 py-1 rounded-lg shadow-xl font-mono font-bold">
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
                strokeWidth={2}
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
