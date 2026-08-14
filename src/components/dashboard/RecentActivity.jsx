import React from 'react';
import { Link } from 'react-router-dom';
import Badge from '../common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ArrowRight, History, TrendingUp, TrendingDown, Eye } from 'lucide-react';

const RecentActivity = ({ trades = [], currency = 'USD' }) => {
  const displayTrades = trades.slice(0, 5);

  return (
    <div className="-mx-4 sm:mx-0 bg-white dark:bg-[#0D1B15] border-y sm:border border-slate-200/80 dark:border-[#1F3A2E] rounded-none sm:rounded-3xl px-2.5 py-3 sm:p-6 md:p-8 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col gap-3 sm:gap-5">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100 dark:border-[#1F3A2E] flex-wrap gap-2">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl bg-slate-100 dark:bg-[#12231C] text-slate-800 dark:text-[#94A3B8] shrink-0">
            <History className="w-4 h-4 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h2 className="text-xs sm:text-lg md:text-xl font-black text-slate-900 dark:text-[#F8FAFC] tracking-tight">Recent Activity</h2>
            <p className="text-[10px] sm:text-xs md:text-sm text-slate-500 dark:text-[#94A3B8] font-semibold">Latest 5 logged trade positions</p>
          </div>
        </div>

        <Link
          to="/journal/history"
          className="text-[11px] sm:text-sm font-extrabold text-emerald-600 hover:text-emerald-700 dark:text-[#10B981] flex items-center gap-1 sm:gap-1.5 transition-colors px-2.5 sm:px-4 py-1 sm:py-2 rounded-xl sm:rounded-2xl hover:bg-emerald-50 dark:hover:bg-[#12231C]"
        >
          View All Trades <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
        </Link>
      </div>

      {/* Content Area */}
      {displayTrades.length === 0 ? (
        <div className="py-6 sm:py-12 text-center text-slate-500 text-xs md:text-sm flex flex-col items-center gap-2.5">
          <div className="p-2.5 rounded-full bg-slate-50 border border-slate-100">
            <History className="w-6 h-6 sm:w-9 sm:h-9 text-slate-400" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-extrabold text-slate-800 text-xs sm:text-base">No trades recorded yet</span>
            <span className="text-slate-400 font-medium text-[11px] sm:text-xs">Click "Add Trade" to start logging your journal!</span>
          </div>
          <Link
            to="/journal/add"
            className="mt-1 px-3.5 py-1.5 sm:px-4 sm:py-2 bg-emerald-500 text-white font-extrabold rounded-xl sm:rounded-2xl text-[11px] sm:text-sm hover:bg-emerald-600 transition-colors shadow-xs"
          >
            Add First Trade
          </Link>
        </div>
      ) : (
        <>
          {/* Mobile Card List View (< md) */}
          <div className="flex flex-col gap-2 md:hidden">
            {displayTrades.map((trade) => {
              const isWin = trade.pnl > 0;
              const isLoss = trade.pnl < 0;
              return (
                <Link
                  key={trade._id || trade.id}
                  to={`/journal/trade/${trade._id || trade.id}`}
                  className="p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-50/70 border border-slate-200/80 flex items-center justify-between gap-2.5 hover:bg-slate-100/80 transition-all"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-black text-slate-900 text-xs">{trade.symbol}</span>
                      <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-slate-200/70 text-slate-700">
                        {trade.market || 'Stock'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-semibold">
                      {formatDate(trade.tradeDate || trade.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex flex-col items-end">
                      <span
                        className={`font-black font-mono text-xs ${
                          isWin ? 'text-emerald-600' : isLoss ? 'text-rose-600' : 'text-slate-600'
                        }`}
                      >
                        {formatCurrency(trade.pnl, currency, true)}
                      </span>
                      <span
                        className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${
                          isWin
                            ? 'bg-emerald-100 text-emerald-700'
                            : isLoss
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {trade.status || (isWin ? 'Win' : isLoss ? 'Loss' : 'Breakeven')}
                      </span>
                    </div>
                    <div className="p-1 rounded-lg bg-white text-slate-400 border border-slate-200/80 shadow-2xs">
                      <Eye className="w-3 h-3" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Desktop Table View (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#26382E] text-slate-500 dark:text-[#94A3B8] text-xs font-extrabold uppercase tracking-wider bg-slate-50 dark:bg-[#101814]">
                  <th className="py-3 px-3.5 rounded-l-xl">Date</th>
                  <th className="py-3 px-3.5">Symbol</th>
                  <th className="py-3 px-3.5">Market</th>
                  <th className="py-3 px-3.5">Type</th>
                  <th className="py-3 px-3.5 text-right">Entry</th>
                  <th className="py-3 px-3.5 text-right">Exit</th>
                  <th className="py-3 px-3.5 text-right">Net P&L</th>
                  <th className="py-3 px-3.5 text-center">Status</th>
                  <th className="py-3 px-3.5 text-center rounded-r-xl">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#26382E]">
                {displayTrades.map((trade) => (
                  <tr key={trade._id || trade.id} className="hover:bg-slate-50/80 dark:hover:bg-[#1A2820] transition-colors group">
                    <td className="py-3.5 px-3.5 text-slate-600 dark:text-[#94A3B8] text-xs md:text-sm font-semibold">
                      {formatDate(trade.tradeDate || trade.createdAt)}
                    </td>
                    <td className="py-3.5 px-3.5 font-black text-slate-900 dark:text-[#F8FAFC] text-sm md:text-base">
                      {trade.symbol}
                    </td>
                    <td className="py-3.5 px-3.5">
                      <Badge status={trade.market || 'Stock'} size="xs" />
                    </td>
                    <td className="py-3.5 px-3.5">
                      <Badge status={trade.tradeType || 'Buy'} size="xs" />
                    </td>
                    <td className="py-3.5 px-3.5 text-right text-slate-700 dark:text-[#F8FAFC] font-mono font-bold text-xs md:text-sm">
                      {formatCurrency(trade.entryPrice, currency)}
                    </td>
                    <td className="py-3.5 px-3.5 text-right text-slate-700 dark:text-[#F8FAFC] font-mono font-bold text-xs md:text-sm">
                      {formatCurrency(trade.exitPrice, currency)}
                    </td>
                    <td className="py-3.5 px-3.5 text-right font-mono font-black text-xs md:text-sm">
                      <span className={trade.pnl > 0 ? 'text-emerald-600 dark:text-[#22C55E]' : trade.pnl < 0 ? 'text-rose-600 dark:text-[#EF4444]' : 'text-slate-600 dark:text-[#94A3B8]'}>
                        {formatCurrency(trade.pnl, currency, true)}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-center">
                      <Badge status={trade.status || (trade.pnl > 0 ? 'Win' : trade.pnl < 0 ? 'Loss' : 'Breakeven')} size="xs" />
                    </td>
                    <td className="py-3.5 px-3.5 text-center">
                      <Link
                        to={`/journal/trade/${trade._id || trade.id}`}
                        className="p-2 rounded-xl text-slate-400 hover:text-emerald-600 dark:hover:text-[#22C55E] hover:bg-emerald-50 dark:hover:bg-[#1A2820] transition-colors inline-flex items-center justify-center cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default RecentActivity;
