import React, { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTradeById, deleteTrade } from '../../redux/slices/tradeSlice';
import Loader from '../../components/common/Loader';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Calendar,
  Clock,
  FileText,
  TrendingUp,
  Coins,
  Globe,
  Briefcase,
  ArrowUpRight,
  ArrowDownRight,
  Info,
} from 'lucide-react';
import toast from 'react-hot-toast';

const TradeDetailsPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedTrade, loading } = useSelector((state) => state.trade);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (id) {
      dispatch(fetchTradeById(id));
    }
  }, [id, dispatch]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this trade record?')) {
      try {
        await dispatch(deleteTrade(id)).unwrap();
        toast.success('Trade record deleted successfully');
        navigate('/journal/history');
      } catch (err) {
        toast.error(err.message || 'Failed to delete trade record');
      }
    }
  };

  if (loading || !selectedTrade) {
    return (
      <div className="py-20 flex justify-center items-center">
        <Loader label="Loading trade details..." />
      </div>
    );
  }

  const currency = user?.currency || 'INR';
  const isWin = selectedTrade.status === 'Win' || selectedTrade.pnl > 0;
  const isLoss = selectedTrade.status === 'Loss' || selectedTrade.pnl < 0;
  const isBuy = (selectedTrade.tradeType || '').toUpperCase() === 'BUY';
  const totalValue = (selectedTrade.entryPrice || 0) * (selectedTrade.quantity || 0);

  // Market Icon mapping
  const getMarketIcon = (marketStr = '') => {
    const m = marketStr.toLowerCase();
    if (m.includes('forex')) return <Globe className="w-5 h-5" />;
    if (m.includes('crypto')) return <Coins className="w-5 h-5" />;
    return <TrendingUp className="w-5 h-5" />;
  };

  return (
    <div className="flex flex-col gap-3.5 sm:gap-6 max-w-4xl mx-auto w-full pb-24 md:pb-12 px-2 sm:px-4 md:px-6 font-sans antialiased">
      {/* 1. Header Navigation & Action Bar (1 Single Row on Mobile) */}
      <div className="flex items-center justify-between gap-1.5 bg-white border border-slate-200/80 rounded-xl sm:rounded-3xl p-2 sm:p-4 shadow-2xs">
        <button
          onClick={() => navigate('/journal/history')}
          className="inline-flex items-center gap-1 text-[10px] sm:text-sm font-extrabold text-slate-700 hover:text-slate-900 bg-slate-100/90 hover:bg-slate-200/80 border border-slate-200/80 px-2 py-1 sm:px-4 sm:py-2.5 rounded-lg sm:rounded-2xl transition-all cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 stroke-[2.5]" />
          <span>Back</span>
          <span className="hidden sm:inline">to Ledger</span>
        </button>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            to={`/journal/edit/${selectedTrade._id}`}
            className="inline-flex items-center gap-1 text-[10px] sm:text-sm font-extrabold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 px-2 py-1 sm:px-4 sm:py-2.5 rounded-lg sm:rounded-2xl transition-all cursor-pointer"
          >
            <Edit2 className="w-3 h-3 sm:w-4 sm:h-4" />
            <span>Edit</span>
            <span className="hidden sm:inline">Position</span>
          </Link>
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-1 text-[10px] sm:text-sm font-extrabold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 px-2 py-1 sm:px-4 sm:py-2.5 rounded-lg sm:rounded-2xl transition-all cursor-pointer"
          >
            <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* 2. Primary Trade Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-3 sm:p-6 md:p-7 shadow-2xs flex flex-col gap-3 sm:gap-6">
        {/* Trade Identity Header */}
        <div className="flex items-start justify-between gap-2 pb-2.5 sm:pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-7 h-7 sm:w-12 sm:h-12 rounded-lg sm:rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center justify-center shrink-0 shadow-2xs">
              {getMarketIcon(selectedTrade.market)}
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
                <h1 className="text-base sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight truncate">
                  {selectedTrade.symbol}
                </h1>
                <span className="text-[8px] sm:text-xs font-extrabold px-1.5 py-0.2 rounded sm:rounded-lg bg-slate-100 text-slate-800 border border-slate-200 shrink-0">
                  {selectedTrade.market || 'Stock'}
                </span>
                <span
                  className={`text-[8px] sm:text-xs font-black px-1.5 py-0.2 rounded sm:rounded-lg border shrink-0 ${
                    isBuy
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {selectedTrade.tradeType ? selectedTrade.tradeType.toUpperCase() : 'BUY'}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[10px] sm:text-xs font-semibold text-slate-500 flex-wrap mt-0.5">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  <span>Date:</span>
                  <strong className="text-slate-800 font-mono">{formatDate(selectedTrade.tradeDate)}</strong>
                </span>
                {selectedTrade.accountName && (
                  <span className="flex items-center gap-1">
                    <Briefcase className="w-3 h-3 text-slate-400" />
                    <span>Account:</span>
                    <strong className="text-slate-800">{selectedTrade.accountName}</strong>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* PnL Hero Banner Box */}
        <div
          className={`p-2.5 sm:p-5 rounded-xl sm:rounded-2xl border flex items-center justify-between gap-2 ${
            isWin
              ? 'bg-emerald-50/70 border-emerald-200/90'
              : isLoss
              ? 'bg-rose-50/70 border-rose-200/90'
              : 'bg-slate-50 border-slate-200/90'
          }`}
        >
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[8px] sm:text-xs font-black uppercase tracking-wider text-slate-500">
              Net Profit / Loss
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[9px] sm:text-xs font-extrabold px-1.5 py-0.2 rounded-full border w-fit ${
                isWin
                  ? 'bg-white text-emerald-700 border-emerald-200'
                  : isLoss
                  ? 'bg-white text-rose-700 border-rose-200'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isWin ? 'bg-emerald-500' : isLoss ? 'bg-rose-500' : 'bg-slate-400'
                }`}
              />
              {selectedTrade.status || (isWin ? 'Win' : isLoss ? 'Loss' : 'Breakeven')}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {isWin ? (
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-6 sm:h-6 text-emerald-600 stroke-[2.5]" />
            ) : isLoss ? (
              <ArrowDownRight className="w-3.5 h-3.5 sm:w-6 sm:h-6 text-rose-600 stroke-[2.5]" />
            ) : null}
            <span
              className={`text-base sm:text-2xl md:text-3xl font-black font-mono tracking-tight ${
                isWin ? 'text-emerald-600' : isLoss ? 'text-rose-600' : 'text-slate-600'
              }`}
            >
              {formatCurrency(selectedTrade.pnl, currency, true)}
            </span>
          </div>
        </div>

        {/* 3. Executive Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
          {/* Entry Price */}
          <div className="p-2 sm:p-4 rounded-lg sm:rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col gap-0.5 min-w-0">
            <span className="text-[8px] sm:text-xs font-black text-slate-400 uppercase tracking-wider truncate">
              Entry Price
            </span>
            <span className="text-[11px] sm:text-base md:text-lg font-black text-slate-900 font-mono truncate">
              {formatCurrency(selectedTrade.entryPrice, currency)}
            </span>
          </div>

          {/* Exit Price */}
          <div className="p-2 sm:p-4 rounded-lg sm:rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col gap-0.5 min-w-0">
            <span className="text-[8px] sm:text-xs font-black text-slate-400 uppercase tracking-wider truncate">
              Exit Price
            </span>
            <span className="text-[11px] sm:text-base md:text-lg font-black text-slate-900 font-mono truncate">
              {formatCurrency(selectedTrade.exitPrice, currency)}
            </span>
          </div>

          {/* Quantity */}
          <div className="p-2 sm:p-4 rounded-lg sm:rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col gap-0.5 min-w-0">
            <span className="text-[8px] sm:text-xs font-black text-slate-400 uppercase tracking-wider truncate">
              Quantity
            </span>
            <span className="text-[11px] sm:text-base md:text-lg font-black text-slate-900 font-mono truncate">
              {selectedTrade.quantity}
            </span>
          </div>

          {/* Position Value */}
          <div className="p-2 sm:p-4 rounded-lg sm:rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col gap-0.5 min-w-0">
            <span className="text-[8px] sm:text-xs font-black text-slate-400 uppercase tracking-wider truncate">
              Total Value
            </span>
            <span className="text-[11px] sm:text-base md:text-lg font-black text-slate-900 font-mono truncate">
              {formatCurrency(totalValue, currency)}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Execution Timing Card (If Present) */}
      {(selectedTrade.entryTime || selectedTrade.exitTime) && (
        <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-3 sm:p-6 shadow-2xs flex flex-col gap-2 sm:gap-4">
          <div className="flex items-center gap-1.5 pb-1.5 border-b border-slate-100">
            <Clock className="w-3 h-3 text-slate-500" />
            <h3 className="text-[10px] sm:text-xs font-black text-slate-900 uppercase tracking-wider">
              Execution Timing
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-4">
            <div className="p-2 sm:p-4 rounded-lg sm:rounded-2xl bg-slate-50 border border-slate-200/70">
              <span className="text-[8px] sm:text-xs font-extrabold text-slate-400 uppercase">Entry Time</span>
              <p className="text-[11px] sm:text-sm font-black font-mono text-slate-900 mt-0.5">
                {selectedTrade.entryTime || 'N/A'}
              </p>
            </div>
            <div className="p-2 sm:p-4 rounded-lg sm:rounded-2xl bg-slate-50 border border-slate-200/70">
              <span className="text-[8px] sm:text-xs font-extrabold text-slate-400 uppercase">Exit Time</span>
              <p className="text-[11px] sm:text-sm font-black font-mono text-slate-900 mt-0.5">
                {selectedTrade.exitTime || 'N/A'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 5. Trade Notes & Strategy Reflections */}
      <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-3 sm:p-6 shadow-2xs flex flex-col gap-2 sm:gap-4">
        <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
          <div className="flex items-center gap-1.5">
            <FileText className="w-3 h-3 text-slate-500" />
            <h3 className="text-[10px] sm:text-xs font-black text-slate-900 uppercase tracking-wider">
              Notes & Reflections
            </h3>
          </div>
        </div>

        {selectedTrade.notes && selectedTrade.notes.trim() !== '' ? (
          <div className="p-2.5 sm:p-5 rounded-lg sm:rounded-2xl bg-slate-50 border-l-4 border-emerald-500 border border-slate-200/80">
            <p className="text-[11px] sm:text-sm text-slate-800 leading-relaxed font-semibold whitespace-pre-line">
              {selectedTrade.notes}
            </p>
          </div>
        ) : (
          <div className="p-2.5 sm:p-4 rounded-lg sm:rounded-2xl bg-slate-50/70 border border-slate-200/60 flex items-center gap-2 text-slate-500">
            <Info className="w-3 h-3 text-slate-400 shrink-0" />
            <p className="text-[10px] sm:text-xs font-semibold">
              No notes recorded for this trade execution. Click <strong className="text-slate-800 font-extrabold">"Edit"</strong> above to add strategy reflections.
            </p>
          </div>
        )}
      </div>

      {/* 6. System Audit Trail Footer */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-2.5 sm:p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[9px] sm:text-xs text-slate-500 font-semibold">
        <span>Logged Date: <strong className="text-slate-800 font-mono">{formatDate(selectedTrade.createdAt, 'MMM DD, YYYY hh:mm A')}</strong></span>
        <span>Last Updated: <strong className="text-slate-800 font-mono">{formatDate(selectedTrade.updatedAt, 'MMM DD, YYYY hh:mm A')}</strong></span>
      </div>
    </div>
  );
};

export default TradeDetailsPage;
