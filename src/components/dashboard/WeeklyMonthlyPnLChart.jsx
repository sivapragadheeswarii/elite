import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { formatCurrency } from '../../utils/formatters';
import { BarChart3, Calendar } from 'lucide-react';

const WeeklyMonthlyPnLChart = ({ trades = [], currency = 'USD' }) => {
  const gridStroke = '#E2E8F0';
  const textFill = '#64748B';
  const [mode, setMode] = useState('weekly'); // 'weekly' | 'monthly'

  // Mock or calculated Weekly data
  const weeklyData = [
    { name: 'Mon', pnl: 250 },
    { name: 'Tue', pnl: -120 },
    { name: 'Wed', pnl: 480 },
    { name: 'Thu', pnl: 310 },
    { name: 'Fri', pnl: -80 },
  ];

  // Mock or calculated Monthly data
  const monthlyData = [
    { name: 'Jan', pnl: 1200 },
    { name: 'Feb', pnl: -450 },
    { name: 'Mar', pnl: 2100 },
    { name: 'Apr', pnl: 1800 },
    { name: 'May', pnl: 950 },
    { name: 'Jun', pnl: 3200 },
    { name: 'Jul', pnl: 1400 },
    { name: 'Aug', pnl: 890 },
  ];

  const activeData = mode === 'weekly' ? weeklyData : monthlyData;

  return (
    <div className="bg-white border border-slate-100/90 rounded-2xl p-5 md:p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col gap-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 tracking-tight">Performance Breakdown</h3>
            <p className="text-xs text-slate-500 font-medium">Profit & loss trend view</p>
          </div>
        </div>

        {/* Mode Selector Toggle */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-500">
          <button
            onClick={() => setMode('weekly')}
            className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
              mode === 'weekly' ? 'bg-white text-slate-800 shadow-2xs font-bold' : 'hover:text-slate-800'
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => setMode('monthly')}
            className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
              mode === 'monthly' ? 'bg-white text-slate-800 shadow-2xs font-bold' : 'hover:text-slate-800'
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* Bar Chart Container */}
      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={activeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: textFill, fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: textFill, fontSize: 11 }} />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const val = payload[0].value;
                  return (
                    <div className="bg-white dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] text-slate-900 dark:text-[#F8FAFC] text-xs px-3 py-2 rounded-xl shadow-xl font-mono">
                      <span className="text-slate-500 dark:text-slate-400 block">{payload[0].payload.name}</span>
                      <span className={`font-bold ${val >= 0 ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-rose-600 dark:text-[#EF4444]'}`}>
                        {formatCurrency(val, currency, true)}
                      </span>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="pnl" radius={[6, 6, 0, 0]}>
              {activeData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? '#10B981' : '#F43F5E'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default WeeklyMonthlyPnLChart;
