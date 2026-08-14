import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAnalyticsData } from '../../redux/slices/analyticsSlice';
import Card from '../../components/common/Card';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import MonthlyPnLBarChart from '../../components/analytics/MonthlyPnLBarChart';
import WinLossPieChart from '../../components/analytics/WinLossPieChart';
import { formatCurrency } from '../../utils/formatters';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Award,
  DollarSign,
  Percent,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const AnalyticsPage = () => {
  const dispatch = useDispatch();
  const { summary, charts, loading } = useSelector((state) => state.analytics);
  const { user } = useSelector((state) => state.auth);

  const [timeframe, setTimeframeFilter] = useState('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const loadAnalytics = (tf = timeframe) => {
    dispatch(
      fetchAnalyticsData({
        timeframe: tf,
        startDate: tf === 'custom' ? startDate : '',
        endDate: tf === 'custom' ? endDate : '',
      })
    );
  };

  useEffect(() => {
    loadAnalytics(timeframe);
  }, [timeframe, dispatch]);

  const handleTimeframeChange = (tf) => {
    setTimeframeFilter(tf);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (startDate && endDate) {
      loadAnalytics('custom');
    }
  };

  const currency = user?.preferredCurrency || 'USD';

  if (loading && !summary.totalTrades && charts.monthlyPnL.length === 0) {
    return <Loader label="Loading analytics telemetry..." />;
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title & Timeframe Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F8FAFC] tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-emerald-600 dark:text-[#22C55E]" /> Trading Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
            Performance telemetry, profit metrics, and visual distribution
          </p>
        </div>

        {/* Timeframe Filter Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-[#101814] p-1.5 rounded-xl border border-slate-200 dark:border-[#26382E] flex-wrap">
          {[
            { id: 'today', label: 'Today' },
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
            { id: 'year', label: 'This Year' },
            { id: 'custom', label: 'Custom' },
          ].map((tf) => (
            <button
              key={tf.id}
              onClick={() => handleTimeframeChange(tf.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                timeframe === tf.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#1A2820]'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Date Range Controls */}
      {timeframe === 'custom' && (
        <Card>
          <form onSubmit={handleCustomSubmit} className="flex flex-wrap items-end gap-3">
            <Input
              label="Start Date"
              type="date"
              icon={Calendar}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <Input
              label="End Date"
              type="date"
              icon={Calendar}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <Button type="submit" variant="primary" size="sm">
              Apply Date Filter
            </Button>
          </form>
        </Card>
      )}

      {/* Summary Cards Grid (6 Summary Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Trades"
          value={summary.totalTrades}
          icon={Award}
          color="indigo"
          subtitle="Positions analyzed"
        />

        <StatCard
          title="Total Profit"
          value={summary.totalProfit}
          isCurrency
          currency={currency}
          icon={TrendingUp}
          color="emerald"
          subtitle="Cumulative profit generated"
        />

        <StatCard
          title="Total Loss"
          value={summary.totalLoss}
          isCurrency
          currency={currency}
          icon={TrendingDown}
          color="rose"
          subtitle="Cumulative loss incurred"
        />

        <StatCard
          title="Win Rate"
          value={`${summary.winRate}%`}
          icon={Percent}
          color={summary.winRate >= 50 ? 'emerald' : 'amber'}
          subtitle="Winning trade ratio"
        />

        <StatCard
          title="Average Profit"
          value={summary.averageProfit}
          isCurrency
          currency={currency}
          icon={DollarSign}
          color="emerald"
          subtitle="Average profit per win"
        />

        <StatCard
          title="Average Loss"
          value={summary.averageLoss}
          isCurrency
          currency={currency}
          icon={DollarSign}
          color="rose"
          subtitle="Average loss per draw"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Monthly Profit & Loss (Bar Chart) */}
        <Card title="Monthly Profit & Loss" subtitle="Month-by-month net return breakdown">
          <MonthlyPnLBarChart data={charts.monthlyPnL} />
        </Card>

        {/* Chart 2: Win vs Loss Distribution (Pie Chart) */}
        <Card title="Win vs Loss Distribution" subtitle="Proportion of trade outcomes">
          <WinLossPieChart data={charts.winLossPie} />
        </Card>
      </div>

      {/* Chart 3: Weekly Performance (Line Chart) */}
      <Card title="Weekly Performance Curve" subtitle="Day-by-day P&L equity progression">
        <div className="h-64 w-full">
          {charts.weeklyPerformance && charts.weeklyPerformance.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.weeklyPerformance} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    color: '#f8fafc',
                  }}
                  formatter={(val) => [formatCurrency(val, currency, true), 'Net P&L']}
                />
                <Line
                  type="monotone"
                  dataKey="pnl"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#10b981' }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs">
              No weekly performance data available
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default AnalyticsPage;
