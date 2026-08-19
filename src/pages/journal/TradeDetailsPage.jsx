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
  ShieldAlert,
  Percent,
  Receipt,
  Smile,
  Frown,
  Meh,
  Target,
  BarChart2,
  Compass,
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
        <Loader label="Loading full trade breakdown..." />
      </div>
    );
  }

  const currency = user?.preferredCurrency || user?.currency || 'INR';
  const isWin = selectedTrade.status === 'Win' || selectedTrade.pnl > 0;
  const isLoss = selectedTrade.status === 'Loss' || selectedTrade.pnl < 0;
  const isBuy = (selectedTrade.tradeType || '').toUpperCase() === 'BUY';

  // Derived Calculations
  const entryPrice = Number(selectedTrade.entryPrice) || 0;
  const exitPrice = Number(selectedTrade.exitPrice) || 0;
  const quantity = Number(selectedTrade.quantity) || 0;
  const stopLoss = Number(selectedTrade.stopLoss) || 0;
  
  const totalValue = entryPrice * quantity;
  const grossPnL = selectedTrade.grossPnL !== undefined && selectedTrade.grossPnL !== 0
    ? selectedTrade.grossPnL
    : (isBuy ? (exitPrice - entryPrice) * quantity : (entryPrice - exitPrice) * quantity);
  
  const brokerage = selectedTrade.brokerageAmount !== undefined && selectedTrade.brokerageAmount !== 0
    ? selectedTrade.brokerageAmount
    : Math.max(0, Number((grossPnL - selectedTrade.pnl).toFixed(2)));

  const pnlPercentage = selectedTrade.pnlPercentage !== undefined && selectedTrade.pnlPercentage !== 0
    ? selectedTrade.pnlPercentage
    : (totalValue > 0 ? Number(((selectedTrade.pnl / totalValue) * 100).toFixed(2)) : 0);

  const priceMovePercentage = entryPrice > 0
    ? Number((isBuy ? ((exitPrice - entryPrice) / entryPrice) * 100 : ((entryPrice - exitPrice) / entryPrice) * 100).toFixed(2))
    : 0;

  const riskAmount = stopLoss > 0 ? Math.abs(entryPrice - stopLoss) * quantity : 0;
  const rrRatio = riskAmount > 0 ? (selectedTrade.pnl / riskAmount).toFixed(2) : null;

  // Market Icon mapping
  const getMarketIcon = (marketStr = '') => {
    const m = marketStr.toLowerCase();
    if (m.includes('forex')) return <Globe className="w-4 h-4" />;
    if (m.includes('crypto')) return <Coins className="w-4 h-4" />;
    return <TrendingUp className="w-4 h-4" />;
  };

  // Mood Icon mapping
  const getMoodIcon = (moodStr = '') => {
    const m = moodStr.toLowerCase();
    if (m === 'happy' || m === 'confident') return <Smile className="w-4 h-4 text-emerald-500" />;
    if (m === 'anxious' || m === 'stressed' || m === 'sad') return <Frown className="w-4 h-4 text-rose-500" />;
    return <Meh className="w-4 h-4 text-amber-500" />;
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 max-w-4xl mx-auto w-full pb-20 md:pb-10 px-3 sm:px-6 font-sans antialiased text-slate-900 dark:text-[#F8FAFC]">
      {/* 1. Top Bar Navigation & Actions */}
      <div className="flex items-center justify-between gap-2 bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 shadow-2xs">
        <button
          onClick={() => navigate('/journal/history')}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-[#12231C] hover:bg-slate-200/80 dark:hover:bg-[#1A3329] border border-slate-200/80 dark:border-[#1F3A2E] px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl transition-all cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Back to Ledger</span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to={`/journal/edit/${selectedTrade._id}`}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/40 border border-blue-200/80 dark:border-blue-800/60 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl transition-all cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Position</span>
          </Link>
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/40 border border-rose-200/80 dark:border-rose-800/60 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* 2. Primary Trade Overview Card */}
      <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-4 sm:p-6 shadow-2xs flex flex-col gap-4 sm:gap-5">
        {/* Trade Identity Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[#1F3A2E]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-[#22C55E] border border-emerald-200/80 dark:border-emerald-800/50 flex items-center justify-center shrink-0">
              {getMarketIcon(selectedTrade.market)}
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-[#F8FAFC] tracking-tight truncate">
                  {selectedTrade.symbol}
                </h1>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#12231C] text-slate-700 dark:text-[#94A3B8] border border-slate-200 dark:border-[#1F3A2E] shrink-0">
                  {selectedTrade.market || 'Stock'}
                </span>
                {selectedTrade.segment && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800/50 shrink-0">
                    {selectedTrade.segment}
                  </span>
                )}
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-md border shrink-0 ${
                    isBuy
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-[#22C55E] border-emerald-200 dark:border-emerald-800/60'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-[#EF4444] border-rose-200 dark:border-rose-800/60'
                  }`}
                >
                  {selectedTrade.tradeType ? selectedTrade.tradeType.toUpperCase() : 'BUY'}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs font-medium text-slate-500 dark:text-[#94A3B8] flex-wrap mt-0.5">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Date:</span>
                  <strong className="text-slate-800 dark:text-slate-200 font-mono">{formatDate(selectedTrade.tradeDate)}</strong>
                </span>
                {(selectedTrade.account?.accountName || selectedTrade.accountName || selectedTrade.account?.brokerName) && (
                  <span className="flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    <span>Account:</span>
                    <strong className="text-slate-800 dark:text-slate-200">
                      {selectedTrade.account?.accountName || selectedTrade.accountName || selectedTrade.account?.brokerName}
                    </strong>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* PnL Hero Banner Box */}
        <div
          className={`p-3.5 sm:p-4 rounded-xl border flex items-center justify-between gap-3 ${
            isWin
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/90 dark:border-emerald-800/60'
              : isLoss
              ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200/90 dark:border-rose-800/60'
              : 'bg-slate-50 dark:bg-[#12231C]/60 border-slate-200/90 dark:border-[#1F3A2E]'
          }`}
        >
          <div className="flex flex-col gap-1 min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
              Net Return (P&L)
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-bold px-2 py-0.5 rounded-full border w-fit ${
                  isWin
                    ? 'bg-white dark:bg-[#0D1B15] text-emerald-700 dark:text-[#22C55E] border-emerald-200 dark:border-emerald-800/60'
                    : isLoss
                    ? 'bg-white dark:bg-[#0D1B15] text-rose-700 dark:text-[#EF4444] border-rose-200 dark:border-rose-800/60'
                    : 'bg-white dark:bg-[#0D1B15] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isWin ? 'bg-emerald-500' : isLoss ? 'bg-rose-500' : 'bg-slate-400'
                  }`}
                />
                {selectedTrade.status || (isWin ? 'Win' : isLoss ? 'Loss' : 'Breakeven')}
              </span>
              <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                Net ROI: {pnlPercentage >= 0 ? `+${pnlPercentage}` : pnlPercentage}%
              </span>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                (Price Move: {priceMovePercentage >= 0 ? `+${priceMovePercentage}` : priceMovePercentage}%)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {isWin ? (
              <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-[#22C55E] stroke-[2.5]" />
            ) : isLoss ? (
              <ArrowDownRight className="w-4 h-4 sm:w-5 sm:h-5 text-rose-600 dark:text-[#EF4444] stroke-[2.5]" />
            ) : null}
            <span
              className={`text-lg sm:text-2xl font-bold font-mono tracking-tight ${
                isWin
                  ? 'text-emerald-600 dark:text-[#22C55E]'
                  : isLoss
                  ? 'text-rose-600 dark:text-[#EF4444]'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {formatCurrency(selectedTrade.pnl, currency, true)}
            </span>
          </div>
        </div>

        {/* 3. Core Price & Quantity Metrics Grid (6 Items) */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
          {/* Entry Price */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5 min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-[#94A3B8] uppercase tracking-wider truncate">
              Entry Price
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-[#F8FAFC] font-mono truncate">
              {formatCurrency(entryPrice, currency)}
            </span>
          </div>

          {/* Exit Price */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5 min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-[#94A3B8] uppercase tracking-wider truncate">
              Exit Price
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-[#F8FAFC] font-mono truncate">
              {formatCurrency(exitPrice, currency)}
            </span>
          </div>

          {/* Quantity */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5 min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-[#94A3B8] uppercase tracking-wider truncate">
              Quantity / Size
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-[#F8FAFC] font-mono truncate">
              {quantity}
            </span>
          </div>

          {/* Position Value */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5 min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-[#94A3B8] uppercase tracking-wider truncate">
              Total Invested Value
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-[#F8FAFC] font-mono truncate">
              {formatCurrency(totalValue, currency)}
            </span>
          </div>

          {/* Stop Loss */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5 min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-[#94A3B8] uppercase tracking-wider truncate flex items-center gap-1">
              <ShieldAlert className="w-3 h-3 text-amber-500" />
              Stop Loss
            </span>
            <span className="text-sm sm:text-base font-bold text-amber-600 dark:text-amber-400 font-mono truncate">
              {stopLoss > 0 ? formatCurrency(stopLoss, currency) : 'N/A'}
            </span>
          </div>

          {/* Risk : Reward Ratio */}
          <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5 min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-[#94A3B8] uppercase tracking-wider truncate flex items-center gap-1">
              <Target className="w-3 h-3 text-indigo-500" />
              Risk Amount / R:R
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-[#F8FAFC] font-mono truncate">
              {riskAmount > 0 ? `${formatCurrency(riskAmount, currency)} (${rrRatio}R)` : 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Financial & Charges Breakdown */}
      <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col gap-3">
        <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-[#1F3A2E]">
          <Receipt className="w-3.5 h-3.5 text-slate-400" />
          <h3 className="text-xs font-bold text-slate-800 dark:text-[#F8FAFC] uppercase tracking-wider">
            Financial & Charges Breakdown
          </h3>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Gross P&L</span>
            <span className={`text-xs sm:text-sm font-bold font-mono ${grossPnL >= 0 ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-rose-600 dark:text-[#EF4444]'}`}>
              {formatCurrency(grossPnL, currency, true)}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Brokerage & Fees</span>
            <span className="text-xs sm:text-sm font-bold font-mono text-slate-700 dark:text-slate-300">
              {formatCurrency(brokerage, currency)}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Return (ROI %)</span>
            <span className={`text-xs sm:text-sm font-bold font-mono ${pnlPercentage >= 0 ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-rose-600 dark:text-[#EF4444]'}`}>
              {pnlPercentage >= 0 ? `+${pnlPercentage}%` : `${pnlPercentage}%`}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Market Type</span>
            <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-[#F8FAFC]">
              {selectedTrade.marketType || selectedTrade.market || 'Equity'}
            </span>
          </div>
        </div>
      </div>

      {/* 5. Strategy & Execution Context */}
      <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col gap-3">
        <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-[#1F3A2E]">
          <Compass className="w-3.5 h-3.5 text-slate-400" />
          <h3 className="text-xs font-bold text-slate-800 dark:text-[#F8FAFC] uppercase tracking-wider">
            Strategy & Execution Context
          </h3>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Trading Session</span>
            <span className="text-xs font-bold text-slate-800 dark:text-[#F8FAFC]">
              {selectedTrade.tradingSession || 'N/A'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Strategy / Type</span>
            <span className="text-xs font-bold text-slate-800 dark:text-[#F8FAFC]">
              {selectedTrade.strategyTradeType || 'N/A'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Entry Setup</span>
            <span className="text-xs font-bold text-slate-800 dark:text-[#F8FAFC]">
              {selectedTrade.entryCondition || 'N/A'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Exit Rule</span>
            <span className="text-xs font-bold text-slate-800 dark:text-[#F8FAFC]">
              {selectedTrade.exitCondition || 'N/A'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Analysis Timeframe</span>
            <span className="text-xs font-bold text-slate-800 dark:text-[#F8FAFC]">
              {selectedTrade.analysisTimeframe || 'N/A'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex flex-col gap-0.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Entry Timeframe</span>
            <span className="text-xs font-bold text-slate-800 dark:text-[#F8FAFC]">
              {selectedTrade.entryTimeframe || 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* 6. Execution Timing & Psychology Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Execution Timing */}
        <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col gap-3">
          <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-[#1F3A2E]">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <h3 className="text-xs font-bold text-slate-800 dark:text-[#F8FAFC] uppercase tracking-wider">
              Execution Timing
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E]">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Entry Time</span>
              <p className="text-xs sm:text-sm font-bold font-mono text-slate-900 dark:text-[#F8FAFC] mt-0.5">
                {selectedTrade.entryTime || 'N/A'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E]">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Exit Time</span>
              <p className="text-xs sm:text-sm font-bold font-mono text-slate-900 dark:text-[#F8FAFC] mt-0.5">
                {selectedTrade.exitTime || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Trader Psychology / Mood */}
        <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col gap-3">
          <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-[#1F3A2E]">
            <Smile className="w-3.5 h-3.5 text-slate-400" />
            <h3 className="text-xs font-bold text-slate-800 dark:text-[#F8FAFC] uppercase tracking-wider">
              Trader Psychology State
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">Execution Mindset</span>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E]">
              {getMoodIcon(selectedTrade.mood)}
              <span className="text-xs font-bold capitalize text-slate-800 dark:text-[#F8FAFC]">
                {selectedTrade.mood || 'Neutral'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 7. Trade Notes & Strategy Reflections */}
      <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col gap-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#1F3A2E]">
          <div className="flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <h3 className="text-xs font-bold text-slate-800 dark:text-[#F8FAFC] uppercase tracking-wider">
              Notes & Reflections
            </h3>
          </div>
        </div>

        {selectedTrade.notes && selectedTrade.notes.trim() !== '' ? (
          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border-l-4 border-emerald-500 border border-slate-200/70 dark:border-[#1F3A2E]">
            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium whitespace-pre-line">
              {selectedTrade.notes}
            </p>
          </div>
        ) : (
          <div className="p-3 sm:p-3.5 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/70 dark:border-[#1F3A2E] flex items-center gap-2 text-slate-500 dark:text-[#94A3B8]">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <p className="text-xs font-medium">
              No notes recorded for this trade execution. Click <strong className="text-slate-800 dark:text-slate-200 font-bold">"Edit Position"</strong> above to add strategy reflections.
            </p>
          </div>
        )}
      </div>

      {/* 8. Audit Trail Footer */}
      <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-xl p-3 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-slate-500 dark:text-[#94A3B8] font-medium">
        <span>Logged Date: <strong className="text-slate-800 dark:text-slate-200 font-mono font-semibold">{formatDate(selectedTrade.createdAt, 'MMM DD, YYYY hh:mm A')}</strong></span>
        <span>Last Updated: <strong className="text-slate-800 dark:text-slate-200 font-mono font-semibold">{formatDate(selectedTrade.updatedAt, 'MMM DD, YYYY hh:mm A')}</strong></span>
      </div>
    </div>
  );
};

export default TradeDetailsPage;
