import React from 'react';
import { Layers } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const TopInstrumentsCard = ({ trades = [], currency = 'INR' }) => {
  // Aggregate by symbol
  const instrumentMap = {};
  trades.forEach((t) => {
    const sym = t.symbol || 'NIFTY';
    if (!instrumentMap[sym]) instrumentMap[sym] = { count: 0, pnl: 0, market: t.market || 'Stock' };
    instrumentMap[sym].count += 1;
    instrumentMap[sym].pnl += t.pnl || 0;
  });

  const instrumentsList = Object.keys(instrumentMap).map((sym) => ({
    symbol: sym,
    ...instrumentMap[sym],
  })).sort((a, b) => b.pnl - a.pnl);

  const hasData = instrumentsList.length > 0;

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl p-2.5 sm:p-5 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col gap-2 sm:gap-3 w-full">
      {/* Header */}
      <div className="flex items-center gap-1.5 sm:gap-2.5">
        <div className="w-1.5 h-3.5 sm:w-1.5 sm:h-4 bg-emerald-500 rounded-full" />
        <h3 className="text-xs sm:text-base font-bold sm:font-extrabold text-slate-900 tracking-tight">Top Instruments</h3>
      </div>

      {/* Content */}
      <div className="w-full">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center py-3 sm:py-4 text-slate-400 gap-1 sm:gap-1.5">
            <Layers className="w-4 h-4 sm:w-6 sm:h-6 stroke-[1.5] text-slate-300" />
            <span className="text-[9.5px] sm:text-xs font-semibold">No data available</span>
          </div>
        ) : (
          <div className="w-full flex flex-col gap-1 sm:gap-2">
            {instrumentsList.map((inst) => (
              <div key={inst.symbol} className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-2xl bg-slate-50/80 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 sm:gap-2.5">
                  <div className="w-5 h-5 sm:w-7 sm:h-7 rounded-md sm:rounded-xl bg-emerald-50 text-emerald-700 font-bold sm:font-extrabold text-[9px] sm:text-xs flex items-center justify-center border border-emerald-100 shrink-0">
                    {inst.symbol.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] sm:text-xs font-bold sm:font-extrabold text-slate-800">{inst.symbol}</span>
                    <span className="text-[8.5px] sm:text-[10px] text-slate-400 font-medium sm:font-semibold">{inst.count} trades</span>
                  </div>
                </div>

                <span className={`text-[10.5px] sm:text-xs font-semibold sm:font-black font-mono ${inst.pnl >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {formatCurrency(inst.pnl, currency, true)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TopInstrumentsCard;
