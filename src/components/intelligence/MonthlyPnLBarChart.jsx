import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { formatCurrency } from '../../utils/formatters';

const MonthlyPnLBarChart = ({ trades = [], currency = 'INR' }) => {
  const gridStroke = '#E2E8F0';
  const textFill = '#64748B';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const monthlyData = months.map((month, idx) => {
    const monthTrades = trades.filter((t) => {
      if (!t.tradeDate) return false;
      return new Date(t.tradeDate).getMonth() === idx;
    });
    const pnl = monthTrades.reduce((acc, curr) => acc + (curr.pnl || 0), 0);
    return { name: month, pnl, count: monthTrades.length };
  });

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl px-2 py-3 sm:p-6 md:p-8 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col gap-2.5 sm:gap-5 w-full">
      {/* Header */}
      <div className="flex items-center justify-between px-1 sm:px-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-1.5 h-4 sm:w-2 sm:h-6 bg-emerald-500 rounded-full" />
          <h3 className="text-xs sm:text-lg md:text-xl font-bold sm:font-black text-slate-900 tracking-tight">Monthly P&L</h3>
        </div>
        <span className="text-[9px] sm:text-xs font-semibold sm:font-bold text-slate-400">Monthly P&L Distribution</span>
      </div>

      {/* Chart */}
      <div className="h-48 sm:h-64 w-full pt-1 sm:pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyData} margin={{ top: 10, right: 5, left: -32, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} interval={0} tick={{ fill: textFill, fontSize: 9.5, fontWeight: 600 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: textFill, fontSize: 9.5, fontWeight: 600 }} />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const val = payload[0].value;
                  return (
                    <div className="bg-white dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] text-slate-900 dark:text-[#F8FAFC] text-[10px] sm:text-xs md:text-sm px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 rounded-xl sm:rounded-2xl shadow-xl font-mono">
                      <span className="text-slate-500 dark:text-slate-400 font-semibold sm:font-bold block">{payload[0].payload.name}</span>
                      <span className={`font-bold sm:font-black text-xs sm:text-base ${val >= 0 ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-rose-600 dark:text-[#EF4444]'}`}>
                        {formatCurrency(val, currency, true)}
                      </span>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="pnl" radius={[4, 4, 0, 0]}>
              {monthlyData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? '#10B981' : '#F43F5E'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MonthlyPnLBarChart;
