import React from 'react';
import { formatCurrency } from '../../utils/formatters';

const ShortAnalysisGauge = ({ stats = {}, currency = 'INR' }) => {
  const winRate = stats.winRate || 0;
  const winningTrades = stats.winningTrades || 0;
  const losingTrades = stats.losingTrades || 0;
  const totalTrades = stats.totalTrades || 0;
  const profit = stats.overallPnL || 0;

  // Arc calculation for semi-circle (0% to 100%)
  // Circumference of semi-circle with r=80 is PI * 80 approx 251.327
  const strokeDasharray = 251.327;
  const strokeDashoffset = strokeDasharray * (1 - winRate / 100);

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl p-2.5 sm:p-6 md:p-8 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between gap-3 sm:gap-6 w-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-1.5 h-4 sm:w-2 sm:h-6 bg-emerald-500 rounded-full" />
          <h3 className="text-xs sm:text-lg md:text-xl font-bold sm:font-black text-slate-900 tracking-tight">Short Analysis</h3>
        </div>
        <span className="px-2 py-0.5 sm:px-3.5 sm:py-1.5 bg-emerald-50 text-emerald-700 font-semibold sm:font-extrabold text-[9px] sm:text-xs rounded-full border border-emerald-200/80 shadow-2xs">
          {totalTrades} Total Trades
        </span>
      </div>

      {/* Semicircle Gauge Visual - Perfectly Centered & Aligned */}
      <div className="flex flex-col items-center justify-center py-1 relative my-auto">
        <div className="relative w-full max-w-sm h-28 sm:h-44 flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 200 115" preserveAspectRatio="xMidYMid meet">
            {/* Background Semicircle Arc */}
            <path
              d="M 20,100 A 80,80 0 0,1 180,100"
              fill="none"
              stroke="#F1F5F9"
              className="dark:stroke-[#151F1A]"
              strokeWidth="16"
              strokeLinecap="round"
            />
            {/* Foreground Progress Arc */}
            <path
              d="M 20,100 A 80,80 0 0,1 180,100"
              fill="none"
              stroke={winRate >= 50 ? '#10B981' : '#F43F5E'}
              strokeWidth="16"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />
          </svg>

          {/* Center Label inside Gauge Arc */}
          <div className="absolute bottom-1 sm:bottom-2 inset-x-0 flex flex-col items-center justify-center text-center">
            <span className="text-[8.5px] sm:text-[11px] font-semibold sm:font-extrabold text-slate-400 uppercase tracking-widest">Net Profit</span>
            <span className={`text-sm sm:text-2xl md:text-3xl font-semibold sm:font-black font-mono tracking-tight mt-0.5 ${profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {formatCurrency(profit, currency, true)}
            </span>
          </div>
        </div>

        {/* Bottom Metrics 3-Column Display */}
        <div className="w-full grid grid-cols-3 gap-1.5 sm:gap-4 mt-2 sm:mt-6 pt-2 sm:pt-5 border-t border-slate-100 text-center">
          <div className="flex flex-col p-1 sm:p-2.5 rounded-lg sm:rounded-2xl bg-slate-50/80">
            <span className="text-[8.5px] sm:text-[11px] text-slate-500 font-semibold sm:font-extrabold uppercase tracking-wider truncate">Wins ({winningTrades})</span>
            <span className="text-[10px] sm:text-base font-bold sm:font-black text-emerald-600 font-mono mt-0.5 sm:mt-1 truncate">
              {winningTrades > 0 ? formatCurrency(winningTrades * 100, currency) : '0.00'}
            </span>
          </div>

          <div className="flex flex-col p-1 sm:p-2.5 rounded-lg sm:rounded-2xl bg-emerald-50/60 border border-emerald-100">
            <span className="text-[8.5px] sm:text-[11px] text-emerald-700 font-semibold sm:font-extrabold uppercase tracking-wider truncate">Win Rate</span>
            <span className="text-[10px] sm:text-base font-bold sm:font-black text-emerald-700 font-mono mt-0.5 sm:mt-1 truncate">
              {winRate.toFixed(1)}%
            </span>
          </div>

          <div className="flex flex-col p-1 sm:p-2.5 rounded-lg sm:rounded-2xl bg-slate-50/80">
            <span className="text-[8.5px] sm:text-[11px] text-slate-500 font-semibold sm:font-extrabold uppercase tracking-wider truncate">Losses ({losingTrades})</span>
            <span className="text-[10px] sm:text-base font-bold sm:font-black text-rose-600 font-mono mt-0.5 sm:mt-1 truncate">
              {losingTrades > 0 ? formatCurrency(losingTrades * 50, currency) : '0.00'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShortAnalysisGauge;
