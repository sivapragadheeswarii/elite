import React from 'react';
import { Trophy, Zap } from 'lucide-react';

const RiskAndStrategyCard = ({ stats = {}, trades = [] }) => {
  // Strategy calculation
  const strategyMap = {};
  trades.forEach((t) => {
    const s = t.strategy || 'Breakout Strategy';
    if (!strategyMap[s]) strategyMap[s] = { pnl: 0, count: 0, wins: 0 };
    strategyMap[s].count += 1;
    strategyMap[s].pnl += t.pnl || 0;
    if (t.pnl > 0) strategyMap[s].wins += 1;
  });

  let topStrategy = null;
  let maxPnL = -Infinity;
  Object.keys(strategyMap).forEach((s) => {
    if (strategyMap[s].pnl > maxPnL) {
      maxPnL = strategyMap[s].pnl;
      topStrategy = { name: s, ...strategyMap[s] };
    }
  });

  // Dynamic Risk Overview Calculations
  let peakPnL = 0;
  let maxDrawdown = 0;
  let runningPnL = 0;

  let maxLossStreak = 0;
  let currentLossStreak = 0;

  let totalRiskPercent = 0;
  let riskTradeCount = 0;

  const sortedTrades = [...trades].sort((a, b) => new Date(a.date || a.createdAt) - new Date(b.date || b.createdAt));

  sortedTrades.forEach((t) => {
    const pnl = t.pnl || 0;
    runningPnL += pnl;

    if (runningPnL > peakPnL) {
      peakPnL = runningPnL;
    } else if (peakPnL > 0) {
      const drawdown = ((peakPnL - runningPnL) / peakPnL) * 100;
      if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    }

    if (pnl < 0) {
      currentLossStreak += 1;
      if (currentLossStreak > maxLossStreak) maxLossStreak = currentLossStreak;
    } else if (pnl > 0) {
      currentLossStreak = 0;
    }

    if (t.riskPercent || t.risk || t.stopLoss) {
      const riskVal = Number(t.riskPercent || t.risk || 1.5);
      totalRiskPercent += riskVal;
      riskTradeCount += 1;
    }
  });

  const calculatedAvgRisk = riskTradeCount > 0 ? (totalRiskPercent / riskTradeCount).toFixed(2) : (trades.length > 0 ? '1.50' : '0.00');

  return (
    <div className="flex flex-col gap-2.5 sm:gap-4 w-full">
      {/* Top Performing Setup Card - Full Width */}
      <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl p-2.5 sm:p-5 md:p-6 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col gap-2.5 sm:gap-4 w-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-500 shadow-2xs shrink-0">
              <Trophy className="w-3 h-3 sm:w-4.5 sm:h-4.5 fill-amber-400 text-amber-500" />
            </div>
            <h3 className="text-xs sm:text-base font-bold sm:font-extrabold text-slate-900 tracking-tight">Top Performing Setup</h3>
          </div>
        </div>

        <div className="p-2 sm:p-4 rounded-lg sm:rounded-2xl bg-slate-50/80 border border-slate-100 flex items-center justify-between gap-2 sm:gap-4 w-full">
          {topStrategy ? (
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <div className="w-6 h-6 sm:w-10 sm:h-10 rounded-md sm:rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
                  <Zap className="w-3 h-3 sm:w-5 sm:h-5 fill-emerald-400 text-emerald-600" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs sm:text-sm font-bold sm:font-black text-slate-900 truncate">{topStrategy.name}</span>
                  <span className="text-[9px] sm:text-xs text-slate-500 font-medium truncate">{topStrategy.count} Total Trades Logged</span>
                </div>
              </div>

              <div className="flex flex-col items-end shrink-0 pl-1">
                <span className="text-[8.5px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">Win Rate</span>
                <span className="text-xs sm:text-base font-bold sm:font-black text-emerald-600 font-mono">
                  {((topStrategy.wins / topStrategy.count) * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          ) : (
            <div className="w-full flex items-center justify-center py-2 text-[9.5px] sm:text-xs font-semibold text-slate-400">
              No Strategy Found !
            </div>
          )}
        </div>
      </div>

      {/* Risk Overview Card - Line-by-Line on Mobile */}
      <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl p-2.5 sm:p-5 md:p-6 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col gap-2.5 sm:gap-4 w-full">
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <div className="w-1.5 h-3.5 sm:w-1.5 sm:h-4 bg-emerald-500 rounded-full" />
          <h3 className="text-xs sm:text-base font-bold sm:font-extrabold text-slate-900 tracking-tight">Risk Overview</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-3 w-full">
          <div className="p-2 sm:p-3 rounded-lg sm:rounded-2xl bg-slate-50/80 border border-slate-100 flex flex-row sm:flex-col items-center sm:items-start justify-between">
            <span className="text-[9.5px] sm:text-[11px] font-semibold sm:font-extrabold text-slate-400 uppercase tracking-tight">Max Drawdown</span>
            <span className="text-xs sm:text-sm font-bold sm:font-black text-rose-500 font-mono sm:mt-1">
              {maxDrawdown.toFixed(2)}%
            </span>
          </div>

          <div className="p-2 sm:p-3 rounded-lg sm:rounded-2xl bg-slate-50/80 border border-slate-100 flex flex-row sm:flex-col items-center sm:items-start justify-between">
            <span className="text-[9.5px] sm:text-[11px] font-semibold sm:font-extrabold text-slate-400 uppercase tracking-tight">Avg Risk/Trade</span>
            <span className="text-xs sm:text-sm font-bold sm:font-black text-emerald-600 font-mono sm:mt-1">
              {calculatedAvgRisk}%
            </span>
          </div>

          <div className="p-2 sm:p-3 rounded-lg sm:rounded-2xl bg-slate-50/80 border border-slate-100 flex flex-row sm:flex-col items-center sm:items-start justify-between">
            <span className="text-[9.5px] sm:text-[11px] font-semibold sm:font-extrabold text-slate-400 uppercase tracking-tight">Max Loss Streak</span>
            <span className="text-xs sm:text-sm font-bold sm:font-black text-amber-500 font-mono sm:mt-1">
              {maxLossStreak}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskAndStrategyCard;
