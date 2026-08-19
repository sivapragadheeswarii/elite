import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchTrades, deleteTrade } from '../../redux/slices/tradeSlice';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Filter,
  X,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import toast from 'react-hot-toast';

const MARKETS = ['Stock', 'Options', 'Futures', 'Forex', 'Crypto'];
const TRADE_TYPES = ['Buy', 'Sell'];
const TRADE_STATUSES = ['Win', 'Loss', 'Breakeven'];

const TradeHistoryPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { trades, loading, totalPages, totalTrades, currentPage } = useSelector(
    (state) => state.trade
  );
  const { user } = useSelector((state) => state.auth);
  const currency = user?.currency || 'INR';

  // Filters State
  const [symbol, setSymbol] = useState('');
  const [market, setMarket] = useState('All');
  const [tradeType, setTradeType] = useState('All');
  const [status, setStatus] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(100);

  // Mobile Filter Drawer/Collapsible state
  const [isFilterOpenMobile, setIsFilterOpenMobile] = useState(false);

  // Calculate active filter count
  const activeFiltersCount =
    (market !== 'All' ? 1 : 0) +
    (tradeType !== 'All' ? 1 : 0) +
    (status !== 'All' ? 1 : 0) +
    (startDate ? 1 : 0) +
    (endDate ? 1 : 0) +
    (symbol ? 1 : 0);

  // Fetch Trades with Filters
  useEffect(() => {
    const filters = {
      page,
      limit: limit === 'All' ? 10000 : limit,
      ...(symbol && { symbol }),
      ...(market !== 'All' && { market }),
      ...(tradeType !== 'All' && { tradeType }),
      ...(status !== 'All' && { status }),
      ...(startDate && { startDate }),
      ...(endDate && { endDate }),
    };

    dispatch(fetchTrades(filters));
  }, [dispatch, page, limit, market, tradeType, status, startDate, endDate]);

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    setPage(1);
    const filters = {
      page: 1,
      limit: limit === 'All' ? 10000 : limit,
      ...(symbol && { symbol }),
      ...(market !== 'All' && { market }),
      ...(tradeType !== 'All' && { tradeType }),
      ...(status !== 'All' && { status }),
      ...(startDate && { startDate }),
      ...(endDate && { endDate }),
    };
    dispatch(fetchTrades(filters));
  };

  const handleResetFilters = () => {
    setSymbol('');
    setMarket('All');
    setTradeType('All');
    setStatus('All');
    setStartDate('');
    setEndDate('');
    setPage(1);
    setLimit(100);
    dispatch(fetchTrades({ page: 1, limit: 100 }));
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this trade log?')) {
      try {
        await dispatch(deleteTrade(id)).unwrap();
        toast.success('Trade record deleted successfully');
      } catch (err) {
        toast.error(err.message || 'Failed to delete trade record');
      }
    }
  };

  // Metrics for Filtered List
  const filteredPnL = trades.reduce((acc, trade) => acc + (trade.pnl || 0), 0);
  const winCount = trades.filter((t) => t.status === 'Win' || t.pnl > 0).length;
  const lossCount = trades.filter((t) => t.status === 'Loss' || t.pnl < 0).length;
  const pageWinRate = trades.length > 0 ? ((winCount / trades.length) * 100).toFixed(1) : 0;

  return (
    <div className="flex flex-col gap-3.5 sm:gap-6 pb-24 md:pb-12 max-w-7xl mx-auto w-full font-sans antialiased px-2 sm:px-4 md:px-6">
      {/* Top Header with Back Button */}
      <div className="flex items-center justify-between gap-2 sm:gap-2.5 bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-2.5 sm:p-5 shadow-2xs">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={() => navigate(-1)}
            className="p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl bg-slate-100/90 text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors border border-slate-200/80 cursor-pointer flex items-center justify-center shrink-0"
            title="Go Back"
            aria-label="Go Back"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
          </button>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <h1 className="text-xs sm:text-lg md:text-xl font-black text-slate-900 tracking-tight truncate">
                <span>Trade History</span>
                <span className="hidden sm:inline"> Ledger</span>
              </h1>
              {totalTrades > 0 && (
                <span className="hidden xs:inline-flex text-[9px] sm:text-xs font-black px-1.5 sm:px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                  {totalTrades}
                </span>
              )}
            </div>
            <p className="text-[10px] sm:text-xs text-slate-500 font-semibold truncate">
              View & filter trade records
            </p>
          </div>
        </div>

        <Link
          to="/journal/add"
          className="px-2.5 py-1.5 sm:px-4 sm:py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-xl sm:rounded-2xl text-[11px] sm:text-sm transition-all shadow-xs shrink-0 flex items-center gap-1"
        >
          <span>+ Add</span>
          <span className="hidden sm:inline">Trade</span>
        </Link>
      </div>

      {/* 1. Filter Control Center */}
      <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-3 sm:p-5 md:p-6 shadow-2xs flex flex-col gap-2.5 sm:gap-4">
        {/* Header bar of filter component */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="p-1 sm:p-2 rounded-lg sm:rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>
            <h2 className="text-xs sm:text-base md:text-lg font-black text-slate-900 tracking-tight">
              Ledger Filters
            </h2>
            {activeFiltersCount > 0 && (
              <span className="text-[9px] sm:text-xs font-black px-1.5 sm:px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                {activeFiltersCount} active
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {activeFiltersCount > 0 && (
              <button
                onClick={handleResetFilters}
                className="flex items-center gap-1 text-[10px] sm:text-xs text-slate-500 hover:text-rose-600 transition-colors font-bold cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span className="hidden xs:inline">Reset</span>
              </button>
            )}

            {/* Filter Toggle Button for Mobile screens */}
            <button
              onClick={() => setIsFilterOpenMobile(!isFilterOpenMobile)}
              className="sm:hidden px-2 py-1 bg-slate-100 rounded-lg text-slate-700 font-extrabold text-[10px] flex items-center gap-1 cursor-pointer border border-slate-200"
            >
              <Filter className="w-3 h-3 text-emerald-600" />
              <span>{isFilterOpenMobile ? 'Close' : 'Filter'}</span>
            </button>
          </div>
        </div>

        {/* Filter Form */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2.5 sm:gap-3">
          {/* Symbol Search Bar - Always Visible */}
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search symbol (e.g. NIFTY, AAPL)..."
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full bg-slate-50/60 border border-slate-200/90 rounded-xl sm:rounded-2xl pl-8 sm:pl-9 pr-7 sm:pr-8 py-2 sm:py-3 text-[11px] sm:text-sm font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
            />
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 absolute left-2.5 sm:left-3 top-2.5 sm:top-3.5 pointer-events-none" />
            {symbol && (
              <button
                type="button"
                onClick={() => setSymbol('')}
                className="absolute right-2.5 sm:right-3 top-2.5 sm:top-3.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            )}
          </div>

          {/* Secondary Filters Container - Collapsible on Mobile, Grid on Desktop */}
          <div className={`${isFilterOpenMobile ? 'flex' : 'hidden'} sm:flex flex-col gap-3 pt-1`}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3.5">
              {/* Market Filter */}
              <div className="flex flex-col gap-1 col-span-1">
                <label className="text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-wider px-1">
                  Market
                </label>
                <select
                  value={market}
                  onChange={(e) => {
                    setMarket(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-slate-50/60 border border-slate-200/90 rounded-xl sm:rounded-2xl px-2 sm:px-4 py-1.5 sm:py-2.5 text-[11px] sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all cursor-pointer truncate"
                >
                  <option value="All">All Markets</option>
                  {MARKETS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              {/* Buy/Sell Filter */}
              <div className="flex flex-col gap-1 col-span-1">
                <label className="text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-wider px-1">
                  Side
                </label>
                <select
                  value={tradeType}
                  onChange={(e) => {
                    setTradeType(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-slate-50/60 border border-slate-200/90 rounded-xl sm:rounded-2xl px-2 sm:px-4 py-1.5 sm:py-2.5 text-[11px] sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all cursor-pointer truncate"
                >
                  <option value="All">All Sides</option>
                  {TRADE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t} Position
                    </option>
                  ))}
                </select>
              </div>

              {/* Outcome Status Filter */}
              <div className="flex flex-col gap-1 col-span-1">
                <label className="text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-wider px-1">
                  Outcome Status
                </label>
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-slate-50/60 border border-slate-200/90 rounded-xl sm:rounded-2xl px-2 sm:px-4 py-1.5 sm:py-2.5 text-[11px] sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all cursor-pointer truncate"
                >
                  <option value="All">All Statuses</option>
                  {TRADE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s} Status
                    </option>
                  ))}
                </select>
              </div>

              {/* Show Rows Limit Filter */}
              <div className="flex flex-col gap-1 col-span-1">
                <label className="text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-wider px-1">
                  Show Rows
                </label>
                <select
                  value={limit}
                  onChange={(e) => {
                    const val = e.target.value === 'All' ? 'All' : Number(e.target.value);
                    setLimit(val);
                    setPage(1);
                  }}
                  className="w-full bg-slate-50/60 border border-slate-200/90 rounded-xl sm:rounded-2xl px-2 sm:px-4 py-1.5 sm:py-2.5 text-[11px] sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all cursor-pointer truncate"
                >
                  <option value={10}>10 Rows</option>
                  <option value={25}>25 Rows</option>
                  <option value={50}>50 Rows</option>
                  <option value={100}>100 Rows (Default)</option>
                  <option value={250}>250 Rows</option>
                  <option value="All">All History</option>
                </select>
              </div>
            </div>

            {/* Date Range Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3.5 pt-2 border-t border-slate-100">
              {/* From Date */}
              <div className="flex items-center gap-1 bg-slate-50/60 border border-slate-200/90 rounded-xl sm:rounded-2xl px-2 sm:px-3.5 py-1.5 sm:py-2 min-w-0">
                <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="text-[10px] sm:text-[11px] text-slate-500 font-extrabold shrink-0">From:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setPage(1);
                  }}
                  className="bg-transparent text-[11px] sm:text-xs text-slate-800 font-mono font-extrabold focus:outline-none w-full min-w-0 cursor-pointer p-0"
                />
              </div>

              {/* To Date */}
              <div className="flex items-center gap-1 bg-slate-50/60 border border-slate-200/90 rounded-xl sm:rounded-2xl px-2 sm:px-3.5 py-1.5 sm:py-2 min-w-0">
                <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="text-[10px] sm:text-[11px] text-slate-500 font-extrabold shrink-0">To:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setPage(1);
                  }}
                  className="bg-transparent text-[11px] sm:text-xs text-slate-800 font-mono font-extrabold focus:outline-none w-full min-w-0 cursor-pointer p-0"
                />
              </div>

              {/* Filter Submit Button */}
              <div className="col-span-2 flex items-center justify-end gap-2 pt-1 sm:pt-0">
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] sm:text-xs font-extrabold px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl transition-all shadow-xs cursor-pointer text-center"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* 2. Summary Strip for Filtered View */}
      {trades.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3.5">
          {/* Page P&L */}
          <div className="bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 flex flex-col gap-0.5 sm:gap-1 shadow-2xs min-w-0">
            <span className="text-[9px] sm:text-xs font-black text-slate-400 uppercase tracking-wider truncate">
              Page Net P&L
            </span>
            <div className="flex items-center gap-1 min-w-0">
              {filteredPnL >= 0 ? (
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-600 shrink-0" />
              )}
              <span
                className={`text-xs sm:text-lg md:text-xl font-black font-mono truncate ${
                  filteredPnL >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {formatCurrency(filteredPnL, currency, true)}
              </span>
            </div>
          </div>

          {/* Page Win Rate */}
          <div className="bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 flex flex-col gap-0.5 sm:gap-1 shadow-2xs min-w-0">
            <span className="text-[9px] sm:text-xs font-black text-slate-400 uppercase tracking-wider truncate">
              Page Win Rate
            </span>
            <span className="text-xs sm:text-lg md:text-xl font-black font-mono text-emerald-600 truncate">
              {pageWinRate}%
            </span>
          </div>

          {/* Winning Trades */}
          <div className="bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 flex flex-col gap-0.5 sm:gap-1 shadow-2xs min-w-0">
            <span className="text-[9px] sm:text-xs font-black text-slate-400 uppercase tracking-wider truncate">
              Winning Trades
            </span>
            <span className="text-xs sm:text-lg md:text-xl font-black font-mono text-emerald-600 truncate">
              {winCount} <span className="text-[9px] sm:text-xs font-bold text-slate-400">wins</span>
            </span>
          </div>

          {/* Losing Trades */}
          <div className="bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 flex flex-col gap-0.5 sm:gap-1 shadow-2xs min-w-0">
            <span className="text-[9px] sm:text-xs font-black text-slate-400 uppercase tracking-wider truncate">
              Losing Trades
            </span>
            <span className="text-xs sm:text-lg md:text-xl font-black font-mono text-rose-600 truncate">
              {lossCount} <span className="text-[9px] sm:text-xs font-bold text-slate-400">losses</span>
            </span>
          </div>
        </div>
      )}

      {/* 3. Trade History Container */}
      <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-3 sm:p-5 md:p-6 shadow-2xs flex flex-col gap-3 sm:gap-4">
        {loading ? (
          <div className="py-16 flex justify-center items-center">
            <Loader label="Loading trade records..." />
          </div>
        ) : trades.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
              <Layers className="w-6 h-6" />
            </div>
            <span className="text-base font-black text-slate-800">No trade records found</span>
            <p className="text-xs text-slate-500 font-semibold max-w-xs">
              No entries match your search criteria. Try clearing filters or add a new trade position.
            </p>
            <Link
              to="/journal/add"
              className="mt-2 text-xs font-extrabold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-5 py-2.5 rounded-xl border border-emerald-200 transition-all shadow-xs"
            >
              + Log New Trade
            </Link>
          </div>
        ) : (
          <>
            {/* MOBILE COMPACT LIST VIEW (Visible on screens smaller than md) */}
            <div className="flex flex-col gap-2 md:hidden">
              {trades.map((trade) => {
                const isWin = trade.status === 'Win' || trade.pnl > 0;
                const isLoss = trade.status === 'Loss' || trade.pnl < 0;
                const isBuy = (trade.tradeType || '').toUpperCase() === 'BUY';

                return (
                  <div
                    key={trade._id}
                    className="bg-white border border-slate-200/90 rounded-xl p-2.5 flex flex-col gap-1.5 shadow-2xs hover:border-slate-300 transition-all"
                  >
                    {/* Row 1: Symbol + Buy/Sell Badge + Status Dot (Left) & Net PnL (Right) */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            isWin ? 'bg-emerald-500' : isLoss ? 'bg-rose-500' : 'bg-slate-400'
                          }`}
                        />
                        <span className="font-black text-xs text-slate-900 tracking-tight truncate">
                          {trade.symbol}
                        </span>
                        <span
                          className={`text-[9px] font-black px-1.5 py-0.2 rounded border shrink-0 ${
                            isBuy
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {trade.tradeType ? trade.tradeType.toUpperCase() : 'BUY'}
                        </span>
                      </div>

                      {/* Net P&L Amount */}
                      <span
                        className={`text-xs font-black font-mono shrink-0 ${
                          isWin
                            ? 'text-emerald-600'
                            : isLoss
                            ? 'text-rose-600'
                            : 'text-slate-600'
                        }`}
                      >
                        {formatCurrency(trade.pnl, currency, true)}
                      </span>
                    </div>

                    {/* Row 2: Sub-info (Date, Market) & Action Buttons */}
                    <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-slate-100 text-[10px]">
                      <div className="flex items-center gap-1 text-slate-500 font-extrabold truncate">
                        <span>{formatDate(trade.tradeDate, 'MMM DD, YYYY')}</span>
                        <span>•</span>
                        <span className="text-slate-700 font-bold">{trade.market || 'Stock'}</span>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-0.5 shrink-0">
                        <Link
                          to={`/journal/trade/${trade._id}`}
                          className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                          title="View details"
                        >
                          <Eye className="w-3 h-3" />
                        </Link>
                        <Link
                          to={`/journal/edit/${trade._id}`}
                          className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                          title="Edit trade"
                        >
                          <Edit2 className="w-3 h-3" />
                        </Link>
                        <button
                          onClick={() => handleDelete(trade._id)}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                          title="Delete trade"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* DESKTOP TABLE VIEW (Visible on medium screens and above) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#26382E] text-slate-700 dark:text-[#94A3B8] text-xs font-black uppercase tracking-wider bg-slate-100/90 dark:bg-[#151F1A]">
                    <th className="py-3.5 px-4 rounded-l-xl">Date</th>
                    <th className="py-3.5 px-4">Symbol</th>
                    <th className="py-3.5 px-4">Market</th>
                    <th className="py-3.5 px-4">Side</th>
                    <th className="py-3.5 px-4 text-right">Entry</th>
                    <th className="py-3.5 px-4 text-right">Exit</th>
                    <th className="py-3.5 px-4 text-right">Qty</th>
                    <th className="py-3.5 px-4 text-right">Net P&L</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-center rounded-r-xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#26382E]">
                  {trades.map((trade) => {
                    const isWin = trade.status === 'Win' || trade.pnl > 0;
                    const isLoss = trade.status === 'Loss' || trade.pnl < 0;
                    const isBuy = (trade.tradeType || '').toUpperCase() === 'BUY';

                    return (
                      <tr
                        key={trade._id}
                        className="hover:bg-slate-50 dark:hover:bg-[#1A2820] transition-colors group"
                      >
                        {/* Trade Date */}
                        <td className="py-4 px-4 text-slate-600 dark:text-[#94A3B8] text-xs md:text-sm font-semibold whitespace-nowrap">
                          {formatDate(trade.tradeDate)}
                        </td>

                        {/* Symbol */}
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="font-black text-sm md:text-base text-slate-900 dark:text-[#F8FAFC] tracking-tight group-hover:text-emerald-600 dark:group-hover:text-[#22C55E] transition-colors">
                            {trade.symbol}
                          </span>
                        </td>

                        {/* Market */}
                        <td className="py-4 px-4 whitespace-nowrap">
                          <Badge status={trade.market || 'Stock'} size="xs" />
                        </td>

                        {/* Buy/Sell */}
                        <td className="py-4 px-4 whitespace-nowrap">
                          <Badge status={trade.tradeType ? trade.tradeType.toUpperCase() : 'BUY'} size="xs" />
                        </td>

                        {/* Entry Price */}
                        <td className="py-4 px-4 text-right text-slate-800 dark:text-[#F8FAFC] font-mono text-xs md:text-sm font-extrabold whitespace-nowrap">
                          {formatCurrency(trade.entryPrice, currency)}
                        </td>

                        {/* Exit Price */}
                        <td className="py-4 px-4 text-right text-slate-800 dark:text-[#F8FAFC] font-mono text-xs md:text-sm font-extrabold whitespace-nowrap">
                          {formatCurrency(trade.exitPrice, currency)}
                        </td>

                        {/* Quantity */}
                        <td className="py-4 px-4 text-right text-slate-800 dark:text-[#F8FAFC] font-mono text-xs md:text-sm font-extrabold whitespace-nowrap">
                          {trade.quantity}
                        </td>

                        {/* Net PnL */}
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <span
                            className={`text-sm md:text-base font-black font-mono ${
                              isWin
                                ? 'text-emerald-600 dark:text-[#22C55E]'
                                : isLoss
                                ? 'text-rose-600 dark:text-[#EF4444]'
                                : 'text-slate-600 dark:text-[#94A3B8]'
                            }`}
                          >
                            {formatCurrency(trade.pnl, currency, true)}
                          </span>
                        </td>

                        {/* Status Badge */}
                        <td className="py-4 px-4 text-center whitespace-nowrap">
                          <Badge status={trade.status || (isWin ? 'Win' : isLoss ? 'Loss' : 'Breakeven')} size="xs" />
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-4 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1">
                            <Link
                              to={`/journal/trade/${trade._id}`}
                              className="p-1.5 text-slate-400 dark:text-[#94A3B8] hover:text-emerald-600 dark:hover:text-[#22C55E] hover:bg-emerald-50 dark:hover:bg-[#1A2820] rounded-lg transition-colors"
                              title="View details"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <Link
                              to={`/journal/edit/${trade._id}`}
                              className="p-1.5 text-slate-400 dark:text-[#94A3B8] hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-[#1A2820] rounded-lg transition-colors"
                              title="Edit trade"
                            >
                              <Edit2 className="w-4 h-4" />
                            </Link>
                            <button
                              onClick={() => handleDelete(trade._id)}
                              className="p-1.5 text-slate-400 dark:text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-[#1A2820] rounded-lg transition-colors cursor-pointer"
                              title="Delete trade"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between pt-3.5 border-t border-slate-200/80 gap-3">
            <span className="text-xs font-bold text-slate-500 text-center sm:text-left">
              Showing page <span className="font-extrabold text-slate-900">{currentPage}</span> of{' '}
              <span className="font-extrabold text-slate-900">{totalPages}</span> ({totalTrades} total trades)
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => {
                  setPage((p) => Math.max(p - 1, 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-extrabold text-slate-700 sm:hidden">
                {page} / {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => {
                  setPage((p) => Math.min(p + 1, totalPages));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TradeHistoryPage;

