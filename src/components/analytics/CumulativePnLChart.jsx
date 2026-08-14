import React from 'react';
import Card from '../common/Card';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { formatCurrency } from '../../utils/formatters';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] p-3 rounded-xl shadow-xl text-xs flex flex-col gap-1">
        <span className="font-semibold text-slate-700 dark:text-[#F8FAFC]">
          Trade #{data.tradeIndex} — {data.date}
        </span>
        <span className="text-slate-500 dark:text-[#94A3B8]">Symbol: <strong className="text-slate-900 dark:text-white">{data.symbol}</strong></span>
        <span className="text-slate-500 dark:text-[#94A3B8]">Trade P&L: <strong className={data.pnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>{formatCurrency(data.pnl, 'USD', true)}</strong></span>
        <div className="mt-1 pt-1 border-t border-slate-200 dark:border-[#26382E] flex items-center justify-between gap-4 font-bold text-slate-700 dark:text-slate-200">
          <span>Cumulative P&L:</span>
          <span className={data.cumulativePnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
            {formatCurrency(data.cumulativePnL, 'USD', true)}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

const CumulativePnLChart = ({ data = [] }) => {
  return (
    <Card title="Cumulative Equity Curve (P&L Over Time)">
      {data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
          No data available for charting. Log some trades to visualize equity curve.
        </div>
      ) : (
        <div className="h-72 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="pnlGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#64748b"
                fontSize={12}
                tickLine={false}
                tickFormatter={(val) => `$${val}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="cumulativePnL"
                stroke="#10b981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#pnlGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
};

export default CumulativePnLChart;
