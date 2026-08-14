import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ArrowRight, History } from 'lucide-react';

const RecentTradesWidget = ({ trades = [], currency = 'USD' }) => {
  return (
    <Card
      title="Recent Trades"
      subtitle="Latest 5 logged trade positions"
      action={
        <Link to="/journal/history">
          <Button variant="outline" size="sm" icon={ArrowRight}>
            View All Trades
          </Button>
        </Link>
      }
    >
      {trades.length === 0 ? (
        <div className="py-8 text-center text-slate-500 dark:text-[#94A3B8] text-sm flex flex-col items-center gap-2">
          <History className="w-8 h-8 text-slate-400 dark:text-[#94A3B8]" />
          <span>No recent trades recorded yet.</span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#26382E] text-slate-500 dark:text-[#94A3B8] text-xs font-extrabold uppercase tracking-wider bg-slate-50 dark:bg-[#101814]">
                <th className="py-2.5 px-3 rounded-l-xl">Date</th>
                <th className="py-2.5 px-3">Symbol</th>
                <th className="py-2.5 px-3">Buy/Sell</th>
                <th className="py-2.5 px-3 text-right">Profit/Loss</th>
                <th className="py-2.5 px-3 text-center rounded-r-xl">Status</th>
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
                    <Badge status={trade.tradeType} size="xs" />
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

export default RecentTradesWidget;
