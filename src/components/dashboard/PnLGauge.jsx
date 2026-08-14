import React from 'react';
import Card from '../common/Card';
import { Gauge } from 'lucide-react';

const PnLGauge = ({ winRate = 0, profitTrades = 0, totalTrades = 0 }) => {
  const rate = Math.min(100, Math.max(0, Number(winRate) || 0));

  // Determine indicator color
  let gaugeColor = '#6b7280'; // gray
  if (rate >= 50) gaugeColor = '#10b981'; // emerald green
  else if (rate > 0) gaugeColor = '#ef4444'; // rose red

  return (
    <Card title="Profitability Meter" action={<Gauge className="w-5 h-5 text-slate-400" />}>
      <div className="flex flex-col items-center justify-center py-4">
        {/* Semi Circle Gauge Representation */}
        <div className="relative w-44 h-24 flex items-end justify-center overflow-hidden">
          {/* Background Track */}
          <div className="w-44 h-44 rounded-full border-[14px] border-slate-800 border-b-transparent border-l-transparent transform -rotate-45" />

          {/* Meter Value Arc overlay */}
          <div
            className="absolute top-0 w-44 h-44 rounded-full border-[14px] border-b-transparent border-l-transparent transition-all duration-700 ease-out"
            style={{
              borderColor: `${gaugeColor} transparent transparent transparent`,
              transform: `rotate(${ -45 + (rate / 100) * 180 }deg)`,
            }}
          />

          {/* Inner Text display */}
          <div className="absolute bottom-1 flex flex-col items-center">
            <span className="text-3xl font-extrabold tracking-tight text-white">{rate}%</span>
            <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">Win Rate</span>
          </div>
        </div>

        <div className="w-full mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <span>Wins: <strong className="text-emerald-400">{profitTrades}</strong></span>
          <span>Total: <strong className="text-slate-200">{totalTrades}</strong></span>
          <span>Losses: <strong className="text-rose-400">{totalTrades - profitTrades}</strong></span>
        </div>
      </div>
    </Card>
  );
};

export default PnLGauge;
