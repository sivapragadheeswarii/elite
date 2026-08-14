import React from 'react';
import { Layers, Award, TrendingDown, DollarSign, Calendar } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const PerformanceSnapshot = ({ stats = {}, currency = 'USD' }) => {
  const {
    totalTrades = 0,
    winningTrades = 0,
    losingTrades = 0,
    overallPnL = 0,
    currentMonthPnL = 0,
    lastMonthPnL = 0,
  } = stats;

  const cards = [
    {
      id: 'total',
      label: 'Total Trades',
      value: totalTrades,
      icon: Layers,
      iconBg: 'bg-blue-50 text-blue-600 border-blue-100',
      subtext: 'Executed trades',
    },
    {
      id: 'winning',
      label: 'Winning Trades',
      value: winningTrades,
      icon: Award,
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      subtext: 'Profitable setups',
    },
    {
      id: 'losing',
      label: 'Losing Trades',
      value: losingTrades,
      icon: TrendingDown,
      iconBg: 'bg-rose-50 text-rose-600 border-rose-100',
      subtext: 'Loss positions',
    },
    {
      id: 'currentMonthPnL',
      label: 'This Month P&L',
      value: formatCurrency(currentMonthPnL, currency, true),
      icon: Calendar,
      iconBg: currentMonthPnL >= 0 ? 'bg-teal-50 text-teal-600 border-teal-100' : 'bg-rose-50 text-rose-600 border-rose-100',
      subtext: 'Current month return',
      isMonetary: true,
      isPositive: currentMonthPnL >= 0,
    },
    {
      id: 'lastMonthPnL',
      label: 'Last Month P&L',
      value: formatCurrency(lastMonthPnL, currency, true),
      icon: Calendar,
      iconBg: lastMonthPnL >= 0 ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-amber-50 text-amber-600 border-amber-100',
      subtext: 'Previous month return',
      isMonetary: true,
      isPositive: lastMonthPnL >= 0,
    },
    {
      id: 'profit',
      label: 'Overall Profit',
      value: formatCurrency(overallPnL, currency, true),
      icon: DollarSign,
      iconBg: overallPnL >= 0 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100',
      subtext: 'Net trading return',
      isMonetary: true,
      isPositive: overallPnL >= 0,
    },
  ];

  return (
    <div className="flex flex-col gap-3.5 w-full">
      <div className="flex items-center justify-between">
        <h2 className="text-xs sm:text-lg md:text-xl font-black text-slate-900 dark:text-[#F8FAFC] tracking-tight">Performance Snapshot</h2>
        <span className="hidden sm:inline-block text-xs text-slate-500 dark:text-[#94A3B8] font-bold px-2.5 py-0.5 bg-slate-100/80 dark:bg-[#12231C] rounded-full">Real-time metrics</span>
      </div>

      <div className="flex sm:grid sm:grid-cols-3 lg:grid-cols-6 overflow-x-auto gap-2.5 sm:gap-3.5 w-full pb-1 sm:pb-0 scrollbar-none snap-x">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 md:p-5 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden group min-w-[135px] w-[135px] sm:w-auto shrink-0 sm:shrink snap-start"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[9.5px] sm:text-xs font-extrabold text-slate-600 dark:text-[#94A3B8] truncate">{card.label}</span>
                <div className={`p-1 sm:p-1.5 rounded-xl border shrink-0 transition-transform group-hover:scale-105 ${card.iconBg}`}>
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>

              <div className="mt-1 sm:mt-3 min-w-0">
                <h3
                  title={String(card.value)}
                  className={`font-black tracking-tight truncate ${
                    card.isMonetary
                      ? `text-xs sm:text-base lg:text-lg font-mono ${
                          card.isPositive ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-rose-600 dark:text-[#EF4444]'
                        }`
                      : 'text-base sm:text-2xl text-slate-900 dark:text-[#F8FAFC] font-mono'
                  }`}
                >
                  {card.value}
                </h3>
                <p className="hidden sm:block text-xs text-slate-400 dark:text-slate-500 font-semibold truncate mt-0.5">
                  {card.subtext}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PerformanceSnapshot;
