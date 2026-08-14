import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const BehavioralBiasCard = ({ trades = [], currency = 'INR' }) => {
  const totalTrades = trades.length;

  const bullTrades = trades.filter((t) => (t.tradeType || '').toUpperCase() === 'BUY');
  const bearTrades = trades.filter((t) => (t.tradeType || '').toUpperCase() === 'SELL');

  const bullCount = bullTrades.length;
  const bearCount = bearTrades.length;

  const bullPnL = bullTrades.reduce((acc, curr) => acc + (curr.pnl || 0), 0);
  const bearPnL = bearTrades.reduce((acc, curr) => acc + (curr.pnl || 0), 0);

  const bullPct = totalTrades > 0 ? ((bullCount / totalTrades) * 100).toFixed(1) : '0.0';
  const bearPct = totalTrades > 0 ? ((bearCount / totalTrades) * 100).toFixed(1) : '0.0';

  let biasText = 'Neutral';
  let biasColor = 'text-slate-800';

  if (bullCount > bearCount) {
    biasText = 'Bullish Bias';
    biasColor = 'text-emerald-600';
  } else if (bearCount > bullCount) {
    biasText = 'Bearish Bias';
    biasColor = 'text-rose-600';
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl p-2.5 sm:p-5 md:p-6 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col gap-2.5 sm:gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <div className="w-1.5 h-3.5 sm:w-1.5 sm:h-4 bg-emerald-500 rounded-full" />
          <h3 className="text-xs sm:text-base font-bold sm:font-extrabold text-slate-900 tracking-tight">Behavioral Bias</h3>
        </div>
        <span className="text-[9px] sm:text-xs font-semibold sm:font-bold text-slate-400">
          Total Trades: {totalTrades}
        </span>
      </div>

      {/* Main Bias Visual */}
      <div className="flex items-center justify-between px-0.5 sm:px-2 py-0.5 sm:py-2">
        {/* Bear Pill */}
        <div className="flex items-center gap-1 sm:gap-2">
          <div className="w-6 h-6 sm:w-10 sm:h-10 rounded-md sm:rounded-xl bg-rose-50 border border-rose-100 text-rose-500 flex items-center justify-center shadow-2xs shrink-0">
            <ArrowDownRight className="w-3 h-3 sm:w-5.5 sm:h-5.5 stroke-[2.5]" />
          </div>
          <span className="text-[9.5px] sm:text-xs font-bold sm:font-extrabold text-slate-700">Bear</span>
        </div>

        {/* Center Status */}
        <div className="flex flex-col items-center text-center px-1">
          <h4 className={`text-xs sm:text-lg font-bold sm:font-black tracking-tight ${biasColor}`}>
            {biasText}
          </h4>
          <p className="text-[8.5px] sm:text-xs text-slate-400 font-medium sm:font-semibold mt-0.5 sm:mt-1">
            Bull: <span className="font-mono text-emerald-600 font-semibold sm:font-bold">{formatCurrency(bullPnL, currency)}</span> • Bear: <span className="font-mono text-rose-600 font-semibold sm:font-bold">{formatCurrency(bearPnL, currency)}</span>
          </p>
        </div>

        {/* Bull Pill */}
        <div className="flex items-center gap-1 sm:gap-2">
          <span className="text-[9.5px] sm:text-xs font-bold sm:font-extrabold text-slate-700">Bull</span>
          <div className="w-6 h-6 sm:w-10 sm:h-10 rounded-md sm:rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-500 flex items-center justify-center shadow-2xs shrink-0">
            <ArrowUpRight className="w-3 h-3 sm:w-5.5 sm:h-5.5 stroke-[2.5]" />
          </div>
        </div>
      </div>

      {/* Progress Bar & Ratio */}
      <div className="flex flex-col gap-1 sm:gap-2 pt-2 sm:pt-3 border-t border-slate-100">
        <div className="h-2 sm:h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
          <div
            style={{ width: `${totalTrades > 0 ? bearPct : 50}%` }}
            className="bg-rose-500 h-full transition-all duration-500"
            title={`Bear: ${bearPct}%`}
          />
          <div
            style={{ width: `${totalTrades > 0 ? bullPct : 50}%` }}
            className="bg-emerald-500 h-full transition-all duration-500"
            title={`Bull: ${bullPct}%`}
          />
        </div>

        <div className="flex items-center justify-between text-[8.5px] sm:text-xs font-medium sm:font-semibold text-slate-500">
          <span>Bear: <strong className="text-slate-800 font-mono">{bearCount} ({bearPct}%)</strong></span>
          <span>Bull: <strong className="text-slate-800 font-mono">{bullCount} ({bullPct}%)</strong></span>
        </div>
      </div>
    </div>
  );
};

export default BehavioralBiasCard;
