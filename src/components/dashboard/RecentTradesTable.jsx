import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ExternalLink, ArrowRight } from 'lucide-react';

const RecentTradesTable = ({ trades = [], currency = 'USD' }) => {
  return (
    <Card
      title="Recent Trades (Last 5)"
      action={
        <Link
          to="/journal/history"
          className="text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 flex items-center gap-1 transition-colors"
        >
          View All Trades <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      {trades.length === 0 ? (
        <div className="py-8 text-center text-slate-500 dark:text-[#94A3B8] text-sm">
          No trades logged yet. Click <strong className="text-emerald-600 dark:text-emerald-400">Add Trade</strong> to start your journal!
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#26382E] text-slate-500 dark:text-[#94A3B8] text-xs font-extrabold uppercase tracking-wider bg-slate-50 dark:bg-[#101814]">
                <th className="py-2.5 px-3 rounded-l-xl">Date</th>
                <th className="py-2.5 px-3">Symbol</th>
                <th className="py-2.5 px-3">Market</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3 text-right">Entry</th>
                <th className="py-2.5 px-3 text-right">Exit</th>
                <th className="py-2.5 px-3 text-right">Net P&L</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-center rounded-r-xl">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#26382E]">
              {trades.map((trade) => (
                <tr key={trade._id} className="hover:bg-slate-50 dark:hover:bg-[#1A2820] transition-colors">
                  <td className="py-3 px-3 text-slate-600 dark:text-[#94A3B8] text-xs font-medium">
                    {formatDate(trade.tradeDate)}
                  </td>
                  <td className="py-3 px-3 font-black text-slate-900 dark:text-[#F8FAFC]">
                    {trade.symbol}
                  </td>
                  <td className="py-3 px-3">
                    <Badge status={trade.market} size="xs" />
                  </td>
                  <td className="py-3 px-3">
                    <Badge status={trade.tradeType} size="xs" />
                  </td>
                  <td className="py-3 px-3 text-right text-slate-700 dark:text-[#F8FAFC] font-mono text-xs font-semibold">
                    {formatCurrency(trade.entryPrice, currency)}
                  </td>
                  <td className="py-3 px-3 text-right text-slate-700 dark:text-[#F8FAFC] font-mono text-xs font-semibold">
                    {formatCurrency(trade.exitPrice, currency)}
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-black font-mono text-xs ${
                      trade.pnl > 0
                        ? 'text-emerald-600 dark:text-[#22C55E]'
                        : trade.pnl < 0
                        ? 'text-rose-600 dark:text-[#EF4444]'
                        : 'text-slate-600 dark:text-[#94A3B8]'
                    }`}
                  >
                    {formatCurrency(trade.pnl, currency, true)}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <Badge status={trade.status} size="xs" />
                  </td>
                  <td className="py-3 px-3 text-center">
                    <Link
                      to={`/journal/trade/${trade._id}`}
                      className="p-1.5 inline-flex items-center justify-center text-slate-400 hover:text-emerald-600 dark:hover:text-[#22C55E] hover:bg-emerald-50 dark:hover:bg-[#1A2820] rounded-lg transition-colors"
                      title="View Details"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

export default RecentTradesTable;
