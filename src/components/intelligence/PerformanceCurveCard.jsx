import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Activity } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const PerformanceCurveCard = ({ trades = [], currency = 'INR' }) => {
  const gridStroke = '#E2E8F0';
  const textFill = '#64748B';
  const hasData = trades.length > 0;

  // Generate cumulative curve data
  let cumulative = 0;
  const chartData = trades.slice().reverse().map((t, idx) => {
    cumulative += t.pnl || 0;
    return {
      name: `Trade ${idx + 1}`,
      cumulativePnL: cumulative,
      symbol: t.symbol,
    };
  });

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl px-2 py-3 sm:p-6 md:p-8 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col gap-2.5 sm:gap-5 w-full">
      {/* Header */}
      <div className="flex items-center justify-between px-1 sm:px-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-1.5 h-4 sm:w-2 sm:h-6 bg-emerald-500 rounded-full" />
          <h3 className="text-xs sm:text-lg md:text-xl font-bold sm:font-black text-slate-900 tracking-tight">Performance Curve</h3>
        </div>
        <span className="text-[9px] sm:text-xs font-semibold sm:font-bold text-slate-400">Cumulative P&L Progress</span>
      </div>

      {/* Content Area */}
      <div className="w-full">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center py-6 sm:py-10 text-slate-400 gap-1.5 sm:gap-2">
            <Activity className="w-7 h-7 sm:w-10 sm:h-10 stroke-[1.5] text-slate-300" />
            <span className="text-[10px] sm:text-xs font-semibold sm:font-bold">No Data Available</span>
          </div>
        ) : (
          <div className="w-full h-48 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -32, bottom: 0 }}>
                <defs>
                  <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  interval="preserveStartEnd"
                  minTickGap={20}
                  tickFormatter={(val) => val.replace('Trade ', 'T#')}
                  tick={{ fill: textFill, fontSize: 10, fontWeight: 600 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: textFill, fontSize: 10, fontWeight: 600 }} 
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] text-slate-900 dark:text-[#F8FAFC] text-[10px] sm:text-xs md:text-sm px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 rounded-xl sm:rounded-2xl shadow-xl font-mono">
                          <span className="text-slate-500 dark:text-slate-400 font-semibold sm:font-bold block">{payload[0].payload.symbol || payload[0].payload.name}</span>
                          <span className="font-bold sm:font-black text-emerald-600 dark:text-[#22C55E] text-xs sm:text-base">
                            {formatCurrency(payload[0].value, currency, true)}
                          </span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="cumulativePnL"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#curveGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default PerformanceCurveCard;
