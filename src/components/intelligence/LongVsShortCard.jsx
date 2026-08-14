import React from 'react';
import { Activity } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const LongVsShortCard = ({ trades = [], currency = 'INR' }) => {
  const longTrades = trades.filter((t) => (t.tradeType || '').toUpperCase() === 'BUY');
  const shortTrades = trades.filter((t) => (t.tradeType || '').toUpperCase() === 'SELL');

  const hasData = trades.length > 0;

  const longPnL = longTrades.reduce((acc, curr) => acc + (curr.pnl || 0), 0);
  const shortPnL = shortTrades.reduce((acc, curr) => acc + (curr.pnl || 0), 0);

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl p-2.5 sm:p-5 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col gap-2 sm:gap-3">
      {/* Header */}
      <div className="flex items-center gap-1.5 sm:gap-2.5">
        <div className="w-1.5 h-3.5 sm:w-1.5 sm:h-4 bg-emerald-500 rounded-full" />
        <h3 className="text-xs sm:text-base font-bold sm:font-extrabold text-slate-900 tracking-tight">Long vs Short</h3>
      </div>

      {/* Content */}
      <div className="w-full">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center py-3 sm:py-4 text-slate-400 gap-1 sm:gap-1.5">
            <Activity className="w-4 h-4 sm:w-6 sm:h-6 stroke-[1.5] text-slate-300" />
            <span className="text-[9.5px] sm:text-xs font-semibold">No data available</span>
          </div>
        ) : (
          <div className="w-full grid grid-cols-2 gap-1.5 sm:gap-3">
            <div className="p-2 sm:p-3.5 rounded-lg sm:rounded-2xl bg-emerald-50/80 dark:bg-[#151F1A] border border-emerald-200/60 dark:border-[#26382E] flex flex-col gap-0.5">
              <span className="text-[9.5px] sm:text-[11px] font-bold text-emerald-800 dark:text-[#22C55E] uppercase tracking-wider">
                Long ({longTrades.length})
              </span>
              <span className="text-xs sm:text-base font-bold sm:font-black font-mono text-emerald-600 dark:text-[#22C55E] truncate">
                {formatCurrency(longPnL, currency, true)}
              </span>
            </div>

            <div className="p-2 sm:p-3.5 rounded-lg sm:rounded-2xl bg-rose-50/80 dark:bg-[#151F1A] border border-rose-200/60 dark:border-[#26382E] flex flex-col gap-0.5">
              <span className="text-[9.5px] sm:text-[11px] font-bold text-rose-800 dark:text-[#EF4444] uppercase tracking-wider">
                Short ({shortTrades.length})
              </span>
              <span className="text-xs sm:text-base font-bold sm:font-black font-mono text-rose-600 dark:text-[#EF4444] truncate">
                {formatCurrency(shortPnL, currency, true)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LongVsShortCard;
