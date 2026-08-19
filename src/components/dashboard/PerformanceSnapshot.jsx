import React from 'react';
import { Layers, Award, TrendingDown, DollarSign, Calendar, Clock, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const PerformanceSnapshot = ({ stats = {}, currency = 'USD', showOnlyOverall = false }) => {
  const {
    totalTrades = 0,
    winningTrades = 0,
    losingTrades = 0,
    todayTrades = 0,
    todayWins = 0,
    todayLosses = 0,
    todayPnL = 0,
    todayProfit = 0,
    todayLoss = 0,
    monthTrades = 0,
    monthWins = 0,
    monthLosses = 0,
    monthProfit = 0,
    monthLoss = 0,
    lastMonthTrades = 0,
    lastMonthWins = 0,
    lastMonthLosses = 0,
    lastMonthProfit = 0,
    lastMonthLoss = 0,
    overallPnL = 0,
    overallProfit = 0,
    overallLoss = 0,
    currentMonthPnL = 0,
    lastMonthPnL = 0,
  } = stats;

  const todayCards = [
    {
      id: 'todayTrades',
      label: 'Today Trades',
      value: todayTrades,
      icon: Clock,
      iconBg: 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900/40',
      subtext: 'Executed today',
    },
    {
      id: 'todayWins',
      label: 'Today Profit Trades',
      value: todayWins,
      icon: Award,
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/40',
      subtext: 'Profitable setups today',
    },
    {
      id: 'todayLosses',
      label: 'Today Loss Trades',
      value: todayLosses,
      icon: TrendingDown,
      iconBg: 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/40',
      subtext: 'Loss positions today',
    },
    {
      id: 'todayPnL',
      label: 'Today P&L',
      value: formatCurrency(todayPnL, currency, true),
      profitVal: formatCurrency(todayProfit, currency, true),
      lossVal: formatCurrency(todayLoss, currency, true),
      icon: todayPnL >= 0 ? ArrowUpRight : ArrowDownRight,
      iconBg: todayPnL >= 0 ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/40' : 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/40',
      subtext: 'Today net return',
      isMonetary: true,
      isPositive: todayPnL >= 0,
    },
  ];

  const monthCards = [
    {
      id: 'monthTrades',
      label: 'This Month Trades',
      value: monthTrades,
      icon: Calendar,
      iconBg: 'bg-teal-50 text-teal-600 border-teal-100 dark:bg-teal-950/40 dark:text-teal-400 dark:border-teal-900/40',
      subtext: 'Executed this month',
    },
    {
      id: 'monthWins',
      label: 'This Month Profit Trades',
      value: monthWins,
      icon: Award,
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/40',
      subtext: 'Profitable setups this month',
    },
    {
      id: 'monthLosses',
      label: 'This Month Loss Trades',
      value: monthLosses,
      icon: TrendingDown,
      iconBg: 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/40',
      subtext: 'Loss positions this month',
    },
    {
      id: 'currentMonthPnL',
      label: 'This Month P&L',
      value: formatCurrency(currentMonthPnL, currency, true),
      profitVal: formatCurrency(monthProfit, currency, true),
      lossVal: formatCurrency(monthLoss, currency, true),
      icon: currentMonthPnL >= 0 ? ArrowUpRight : ArrowDownRight,
      iconBg: currentMonthPnL >= 0 ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/40' : 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/40',
      subtext: 'Current month return',
      isMonetary: true,
      isPositive: currentMonthPnL >= 0,
    },
  ];

  const overallCards = [
    {
      id: 'total',
      label: 'Total Trades',
      value: totalTrades,
      icon: Layers,
      iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900/40',
      subtext: 'All-time executed',
    },
    {
      id: 'winning',
      label: 'Winning Trades',
      value: winningTrades,
      icon: Award,
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/40',
      subtext: 'All-time profitable',
    },
    {
      id: 'losing',
      label: 'Losing Trades',
      value: losingTrades,
      icon: TrendingDown,
      iconBg: 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/40',
      subtext: 'All-time loss positions',
    },
    {
      id: 'lastMonthPnL',
      label: 'Last Month P&L',
      value: formatCurrency(lastMonthPnL, currency, true),
      profitVal: formatCurrency(lastMonthProfit, currency, true),
      lossVal: formatCurrency(lastMonthLoss, currency, true),
      icon: Calendar,
      iconBg: lastMonthPnL >= 0 ? 'bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-900/40' : 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900/40',
      subtext: 'Previous month return',
      isMonetary: true,
      isPositive: lastMonthPnL >= 0,
    },
    {
      id: 'profit',
      label: 'Overall Profit',
      value: formatCurrency(overallPnL, currency, true),
      profitVal: formatCurrency(overallProfit, currency, true),
      lossVal: formatCurrency(overallLoss, currency, true),
      icon: DollarSign,
      iconBg: overallPnL >= 0 ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/40' : 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/40',
      subtext: 'Net trading return',
      isMonetary: true,
      isPositive: overallPnL >= 0,
    },
  ];

  const renderCard = (card) => {
    const Icon = card.icon;
    const hasBreakdown = card.profitVal !== undefined && card.lossVal !== undefined;

    return (
      <div
        key={card.id}
        className="bg-white dark:bg-[#0D1B15] border border-slate-200/90 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 md:p-6 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden group min-w-[155px] w-[155px] sm:w-auto shrink-0 sm:shrink snap-start"
      >
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-[#94A3B8] truncate">{card.label}</span>
          <div className={`p-1.5 sm:p-2 rounded-xl border shrink-0 transition-transform group-hover:scale-105 ${card.iconBg}`}>
            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        <div className="mt-2.5 sm:mt-4 min-w-0">
          {hasBreakdown ? (
            <div className="flex flex-col gap-1 sm:gap-1.5 font-mono min-w-0">
              <span
                title={`Profit: ${card.profitVal}`}
                className="text-xs sm:text-sm font-semibold tracking-tight text-emerald-600 dark:text-[#22C55E] truncate block"
              >
                Profit: {card.profitVal}
              </span>
              <span
                title={`Loss: ${card.lossVal}`}
                className="text-xs sm:text-sm font-semibold tracking-tight text-rose-500 dark:text-[#EF4444] truncate block"
              >
                Loss: {card.lossVal}
              </span>
            </div>
          ) : (
            <>
              <h3
                title={String(card.value)}
                className={`font-semibold tracking-tight truncate ${
                  card.isMonetary
                    ? `text-sm sm:text-lg lg:text-xl font-mono ${
                        card.isPositive ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-rose-600 dark:text-[#EF4444]'
                      }`
                    : 'text-xl sm:text-2xl lg:text-3xl text-slate-900 dark:text-[#F8FAFC] font-mono'
                }`}
              >
                {card.value}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium truncate mt-1">
                {card.subtext}
              </p>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-7 w-full">
      {/* 1. Overall Performance Row */}
      <div className="flex flex-col gap-3 w-full">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 dark:text-[#F8FAFC] tracking-tight">Overall Performance</h2>
          <span className="text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8] font-bold px-3 py-1 bg-slate-100/90 dark:bg-[#12231C] rounded-full">All-time metrics</span>
        </div>
        <div className="flex sm:grid sm:grid-cols-3 lg:grid-cols-5 overflow-x-auto gap-3 sm:gap-4 w-full pb-1 sm:pb-0 scrollbar-none snap-x">
          {overallCards.map(renderCard)}
        </div>
      </div>

      {!showOnlyOverall && (
        <>
          {/* 2. Today's Performance Row */}
          <div className="flex flex-col gap-3 w-full">
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 dark:text-[#F8FAFC] tracking-tight">Today's Performance</h2>
              <span className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 font-bold px-3 py-1 bg-emerald-50 dark:bg-[#12231C] border border-emerald-200/80 dark:border-[#1F3A2E] rounded-full">Today Metrics</span>
            </div>
            <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 overflow-x-auto gap-3 sm:gap-4 w-full pb-1 sm:pb-0 scrollbar-none snap-x">
              {todayCards.map(renderCard)}
            </div>
          </div>

          {/* 3. This Month's Performance Row */}
          <div className="flex flex-col gap-3 w-full">
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 dark:text-[#F8FAFC] tracking-tight">This Month's Performance</h2>
              <span className="text-xs sm:text-sm text-teal-700 dark:text-teal-400 font-bold px-3 py-1 bg-teal-50 dark:bg-[#12231C] border border-teal-200/80 dark:border-[#1F3A2E] rounded-full">Monthly Metrics</span>
            </div>
            <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 overflow-x-auto gap-3 sm:gap-4 w-full pb-1 sm:pb-0 scrollbar-none snap-x">
              {monthCards.map(renderCard)}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default PerformanceSnapshot;
