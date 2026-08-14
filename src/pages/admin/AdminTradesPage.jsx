import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import {
  TrendingUp,
  Search,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  User,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Smile,
  ShieldAlert,
  Save,
  CheckCircle,
  ArrowLeft,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminTradesPage = () => {
  const navigate = useNavigate();
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [userFilter, setUserFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'Buy' | 'Sell'
  const [pnlFilter, setPnlFilter] = useState('all'); // 'all' | 'profit' | 'loss'
  const [accountFilter, setAccountFilter] = useState('all');

  // Unique Lists for Dropdown Filters
  const [usersList, setUsersList] = useState([]);
  const [accountsList, setAccountsList] = useState([]);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal States
  const [viewTradeModal, setViewTradeModal] = useState(null);
  const [editTradeModal, setEditTradeModal] = useState(null);
  const [editForm, setEditForm] = useState({
    symbol: '',
    tradeType: 'Buy',
    entryPrice: '',
    exitPrice: '',
    quantity: '',
    stopLoss: '',
    pnl: '',
    brokerage: '',
    status: 'Closed',
    remark: '',
    accountName: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchTrades = async () => {
    try {
      setRefreshing(true);
      const res = await API.get('/admin/trades');
      if (res.data.success) {
        const tradesData = res.data.trades || [];
        setTrades(tradesData);

        // Extract unique Users & Accounts for dropdown filters
        const uMap = new Map();
        const aSet = new Set();

        tradesData.forEach((t) => {
          if (t.user && t.user._id) {
            uMap.set(t.user._id, t.user.name || t.user.email);
          }
          if (t.accountName) {
            aSet.add(t.accountName);
          }
        });

        setUsersList(Array.from(uMap.entries()).map(([id, name]) => ({ id, name })));
        setAccountsList(Array.from(aSet));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch system trades');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTrades();
  }, []);

  // Filter Logic
  const filteredTrades = trades.filter((t) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      (t.symbol && t.symbol.toLowerCase().includes(query)) ||
      (t.user?.name && t.user.name.toLowerCase().includes(query)) ||
      (t.user?.email && t.user.email.toLowerCase().includes(query)) ||
      (t.accountName && t.accountName.toLowerCase().includes(query));

    const matchesUser = userFilter === 'all' || (t.user && t.user._id === userFilter);
    const matchesType = typeFilter === 'all' || t.tradeType?.toLowerCase() === typeFilter.toLowerCase();

    const pnlVal = t.pnl || 0;
    const matchesPnl =
      pnlFilter === 'all' ||
      (pnlFilter === 'profit' && pnlVal > 0) ||
      (pnlFilter === 'loss' && pnlVal < 0);

    const matchesAccount = accountFilter === 'all' || t.accountName === accountFilter;

    return matchesSearch && matchesUser && matchesType && matchesPnl && matchesAccount;
  });

  // View Mode: 'userGrouped' (default) | 'allTrades'
  const [viewMode, setViewMode] = useState('userGrouped');

  // Modal State for viewing all trades of a specific user
  const [viewUserModal, setViewUserModal] = useState(null);

  // Group filtered trades by User
  const groupedUsers = useMemo(() => {
    const map = new Map();

    filteredTrades.forEach((t) => {
      const uId = t.user?._id || t.user?.email || 'unknown';
      if (!map.has(uId)) {
        map.set(uId, {
          user: t.user || { name: 'Unknown User', email: 'N/A' },
          trades: [],
          totalTrades: 0,
          winningTrades: 0,
          losingTrades: 0,
          totalPnL: 0,
          buyCount: 0,
          sellCount: 0,
          lastTradeDate: null,
        });
      }

      const grp = map.get(uId);
      grp.trades.push(t);
      grp.totalTrades += 1;

      const pnlVal = Number(t.pnl) || 0;
      grp.totalPnL += pnlVal;

      if (pnlVal > 0) grp.winningTrades += 1;
      if (pnlVal < 0) grp.losingTrades += 1;

      if (t.tradeType === 'Buy') grp.buyCount += 1;
      if (t.tradeType === 'Sell') grp.sellCount += 1;

      const tDate = new Date(t.createdAt || t.tradeDate);
      if (!grp.lastTradeDate || tDate > grp.lastTradeDate) {
        grp.lastTradeDate = tDate;
      }
    });

    return Array.from(map.values()).sort((a, b) => b.totalTrades - a.totalTrades);
  }, [filteredTrades]);

  // Pagination Calculations
  const currentList = viewMode === 'userGrouped' ? groupedUsers : filteredTrades;
  const totalPages = Math.ceil(currentList.length / itemsPerPage) || 1;
  const paginatedItems = currentList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, userFilter, typeFilter, pnlFilter, accountFilter, viewMode]);

  // Open Edit Modal
  const handleOpenEditModal = (t) => {
    setEditTradeModal(t);
    setEditForm({
      symbol: t.symbol || '',
      tradeType: t.tradeType || 'Buy',
      entryPrice: t.entryPrice !== undefined ? t.entryPrice : '',
      exitPrice: t.exitPrice !== undefined ? t.exitPrice : '',
      quantity: t.quantity !== undefined ? t.quantity : '',
      stopLoss: t.stopLoss !== undefined ? t.stopLoss : '',
      pnl: t.pnl !== undefined ? t.pnl : '',
      brokerage: t.brokerage !== undefined ? t.brokerage : '',
      status: t.status || 'Closed',
      remark: t.remark || '',
      accountName: t.accountName || '',
    });
  };

  // Save Edit Trade
  const handleSaveEditTrade = async (e) => {
    e.preventDefault();
    if (!editTradeModal) return;

    try {
      setSavingEdit(true);
      const payload = {
        ...editForm,
        entryPrice: Number(editForm.entryPrice) || 0,
        exitPrice: editForm.exitPrice !== '' ? Number(editForm.exitPrice) : undefined,
        quantity: Number(editForm.quantity) || 1,
        stopLoss: editForm.stopLoss !== '' ? Number(editForm.stopLoss) : undefined,
        pnl: Number(editForm.pnl) || 0,
        brokerage: Number(editForm.brokerage) || 0,
      };

      const res = await API.put(`/admin/trades/${editTradeModal._id}`, payload);
      if (res.data.success) {
        toast.success(`Trade for "${editForm.symbol}" updated successfully`);
        setEditTradeModal(null);
        fetchTrades();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update trade');
    } finally {
      setSavingEdit(false);
    }
  };

  // Delete Trade
  const handleDeleteTrade = async (tradeId, symbol) => {
    if (window.confirm(`Are you sure you want to delete trade for "${symbol}"?`)) {
      try {
        const res = await API.delete(`/admin/trades/${tradeId}`);
        if (res.data.success) {
          toast.success(`Trade for "${symbol}" deleted successfully`);
          setTrades((prev) => prev.filter((t) => t._id !== tradeId));
          if (viewUserModal) {
            setViewUserModal((prev) =>
              prev ? { ...prev, trades: prev.trades.filter((t) => t._id !== tradeId) } : null
            );
          }
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete trade');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
        <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
          Loading System Trade Ledger...
        </p>
      </div>
    );
  }

  // Summary calculation for filtered trades
  const totalNetPnL = filteredTrades.reduce((acc, t) => acc + (Number(t.pnl) || 0), 0);

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full font-sans pb-16">
      {/* Top Header Banner */}
      <div className="flex flex-row items-center justify-between gap-2.5 pb-3 border-b border-slate-200/80 dark:border-[#1F3A2E]">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-1.5 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-[#0D1B15] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] flex items-center justify-center transition-all cursor-pointer shrink-0 active:scale-95 shadow-2xs"
            title="Go Back"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-700 dark:text-slate-200" />
          </button>
          <div className="flex flex-col gap-0.5 min-w-0">
            <h1 className="text-sm sm:text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight truncate">
              System Trade Ledger & Analytics
            </h1>
            <p className="text-[9.5px] sm:text-xs text-slate-500 dark:text-slate-400 leading-normal truncate">
              Monitor real-time trades, view details, and manage logs.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchTrades}
          disabled={refreshing}
          className="px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-400 font-extrabold text-[10px] sm:text-xs flex items-center justify-center gap-1 transition-all cursor-pointer w-fit shrink-0 active:scale-95 shadow-2xs"
        >
          <RefreshCw className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* 2-Column Summary Metrics Grid on Mobile */}
      <div className="grid grid-cols-2 sm:grid-cols-2 gap-2.5 sm:gap-4">
        <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-md flex flex-col justify-between min-w-0">
          <span className="text-[9px] sm:text-[10px] font-extrabold text-slate-400 uppercase tracking-wider truncate">Filtered Trades</span>
          <h3 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white font-mono mt-1 truncate" title={`${filteredTrades.length} Trades`}>
            {filteredTrades.length} Trades
          </h3>
          <p className="text-[9.5px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">Total in current view</p>
        </div>

        <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-md flex flex-col justify-between min-w-0">
          <span className="text-[9px] sm:text-[10px] font-extrabold text-slate-400 uppercase tracking-wider truncate">Filtered Net P&L</span>
          <h3
            className={`text-lg sm:text-2xl font-black font-mono mt-1 truncate ${
              totalNetPnL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}
            title={totalNetPnL >= 0 ? `+₹${totalNetPnL.toLocaleString()}` : `-₹${Math.abs(totalNetPnL).toLocaleString()}`}
          >
            {totalNetPnL >= 0 ? `+₹${totalNetPnL.toLocaleString()}` : `-₹${Math.abs(totalNetPnL).toLocaleString()}`}
          </h3>
          <p className="text-[9.5px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">Combined P&L total</p>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="flex flex-col gap-3 sm:gap-4 bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-xl">
        {/* View Mode Switcher Header */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-200 dark:border-[#1F3A2E]">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0D1B15] p-1 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-[#1F3A2E] w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setViewMode('userGrouped')}
              className={`flex-1 sm:flex-none justify-center px-2.5 sm:px-3.5 py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'userGrouped'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Grouped by User ({groupedUsers.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('allTrades')}
              className={`flex-1 sm:flex-none justify-center px-2.5 sm:px-3.5 py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'allTrades'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>All Trade Logs ({filteredTrades.length})</span>
            </button>
          </div>

          <span className="text-[10px] sm:text-xs font-bold text-slate-400">
            {viewMode === 'userGrouped'
              ? 'Showing 1 row per trader with trade history view'
              : 'Showing all individual trade executions'}
          </span>
        </div>

        {/* Filters and Search Control Panel */}
        <div className="flex flex-col gap-3 pb-4 border-b border-slate-200 dark:border-[#1F3A2E]">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 justify-between">
            {/* Filter Dropdowns Grid */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1 shrink-0">
                <Filter className="w-3.5 h-3.5" /> Filters:
              </span>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
                {/* User Filter */}
                <select
                  value={userFilter}
                  onChange={(e) => setUserFilter(e.target.value)}
                  className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-800 dark:text-slate-200 text-xs rounded-xl px-2 py-2 font-bold focus:outline-none focus:border-emerald-500 w-full truncate"
                >
                  <option value="all">All Users</option>
                  {usersList.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>

                {/* Trade Type Filter */}
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-800 dark:text-slate-200 text-xs rounded-xl px-2 py-2 font-bold focus:outline-none focus:border-emerald-500 w-full truncate"
                >
                  <option value="all">All Types</option>
                  <option value="Buy">Buy Only</option>
                  <option value="Sell">Sell Only</option>
                </select>

                {/* Profit / Loss Filter */}
                <select
                  value={pnlFilter}
                  onChange={(e) => setPnlFilter(e.target.value)}
                  className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-800 dark:text-slate-200 text-xs rounded-xl px-2 py-2 font-bold focus:outline-none focus:border-emerald-500 w-full truncate"
                >
                  <option value="all">All Results</option>
                  <option value="profit">Profit (+)</option>
                  <option value="loss">Loss (-)</option>
                </select>

                {/* Account Filter */}
                {accountsList.length > 0 && (
                  <select
                    value={accountFilter}
                    onChange={(e) => setAccountFilter(e.target.value)}
                    className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-800 dark:text-slate-200 text-xs rounded-xl px-2 py-2 font-bold focus:outline-none focus:border-emerald-500 w-full truncate"
                  >
                    <option value="all">All Accounts</option>
                    {accountsList.map((acc) => (
                      <option key={acc} value={acc}>
                        {acc}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* Search Input */}
            <div className="relative flex items-center w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search symbol, user, account..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-900 dark:text-slate-200 text-xs rounded-xl pl-9 pr-4 py-2 font-medium focus:outline-none focus:border-emerald-500 w-full"
              />
            </div>
          </div>
        </div>

        {/* VIEW MODE 1: GROUPED BY USER TABLE */}
        {viewMode === 'userGrouped' && (
          <>
            {paginatedItems.length > 0 ? (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-[#1F3A2E]">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[#1F3A2E] text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50 dark:bg-[#0D1B15]">
                      <th className="py-3 px-4 rounded-l-xl">User Name & Email</th>
                      <th className="py-3 px-4 text-center">Total Trades</th>
                      <th className="py-3 px-4 text-center">Win / Loss</th>
                      <th className="py-3 px-4 text-right">Combined Net P&L</th>
                      <th className="py-3 px-4 text-center">Win Rate</th>
                      <th className="py-3 px-4 text-center">Last Traded</th>
                      <th className="py-3 px-4 text-right rounded-r-xl">Trade History</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1F3A2E] text-xs">
                    {paginatedItems.map((grp) => {
                      const winRate =
                        grp.totalTrades > 0
                          ? ((grp.winningTrades / grp.totalTrades) * 100).toFixed(0)
                          : 0;

                      return (
                        <tr
                          key={grp.user?._id || grp.user?.email}
                          className="hover:bg-slate-50/80 dark:hover:bg-[#0D1B15]/60 transition-colors"
                        >
                          {/* User Name & Email */}
                          <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                            <div className="flex flex-col">
                              <span className="text-sm font-extrabold">{grp.user?.name || 'Unknown User'}</span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {grp.user?.email || 'N/A'}
                              </span>
                            </div>
                          </td>

                          {/* Total Trades Count */}
                          <td className="py-3.5 px-4 text-center font-mono font-black">
                            <span className="bg-slate-100 dark:bg-[#12231C] px-3 py-1 rounded-xl text-slate-900 dark:text-white border border-slate-200 dark:border-[#1F3A2E]">
                              {grp.totalTrades} Trades
                            </span>
                          </td>

                          {/* Win / Loss Breakdown */}
                          <td className="py-3.5 px-4 text-center font-mono font-bold text-[11px]">
                            <span className="text-emerald-600 dark:text-emerald-400">{grp.winningTrades} Wins</span>
                            <span className="text-slate-400 mx-1">/</span>
                            <span className="text-rose-600 dark:text-rose-400">{grp.losingTrades} Losses</span>
                          </td>

                          {/* Combined Net P&L */}
                          <td className="py-3.5 px-4 text-right font-mono font-black text-sm">
                            <span
                              className={
                                grp.totalPnL > 0
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : grp.totalPnL < 0
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-slate-500'
                              }
                            >
                              {grp.totalPnL >= 0
                                ? `+₹${grp.totalPnL.toLocaleString()}`
                                : `-₹${Math.abs(grp.totalPnL).toLocaleString()}`}
                            </span>
                          </td>

                          {/* Win Rate */}
                          <td className="py-3.5 px-4 text-center font-mono font-extrabold">
                            <span className="text-emerald-600 dark:text-emerald-400">{winRate}%</span>
                          </td>

                          {/* Last Traded */}
                          <td className="py-3.5 px-4 text-center text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                            {grp.lastTradeDate ? grp.lastTradeDate.toLocaleDateString() : 'N/A'}
                          </td>

                          {/* Actions: View User Trades Modal */}
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => setViewUserModal(grp)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View Trades ({grp.totalTrades})</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500 gap-2">
                <Briefcase className="w-10 h-10 text-slate-400" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No user trade summary available</p>
              </div>
            )}
          </>
        )}

        {/* VIEW MODE 2: ALL TRADES TABLE */}
        {viewMode === 'allTrades' && (
          <>
            {paginatedItems.length > 0 ? (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-[#1F3A2E]">
                <table className="w-full text-left border-collapse min-w-[780px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[#1F3A2E] text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50 dark:bg-[#0D1B15]">
                      <th className="py-3 px-4 rounded-l-xl">User Name</th>
                      <th className="py-3 px-4">Account</th>
                      <th className="py-3 px-4">Instrument</th>
                      <th className="py-3 px-4 text-center">Type</th>
                      <th className="py-3 px-4 text-right">Entry Price</th>
                      <th className="py-3 px-4 text-right">Exit Price</th>
                      <th className="py-3 px-4 text-center">Qty</th>
                      <th className="py-3 px-4 text-right">P&L</th>
                      <th className="py-3 px-4 text-center">Trade Date</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-right rounded-r-xl">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1F3A2E] text-xs">
                    {paginatedItems.map((t) => {
                      const pnlVal = t.pnl || 0;
                      const isProfit = pnlVal > 0;
                      const isLoss = pnlVal < 0;

                      return (
                        <tr
                          key={t._id}
                          className="hover:bg-slate-50/80 dark:hover:bg-[#0D1B15]/60 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                            <div className="flex flex-col">
                              <span>{t.user?.name || 'Unknown User'}</span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {t.user?.email || 'N/A'}
                              </span>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-medium">
                            {t.accountName || t.brokerName || 'Primary Account'}
                          </td>

                          <td className="py-3.5 px-4 font-mono font-black text-slate-900 dark:text-white">
                            {t.symbol}
                          </td>

                          <td className="py-3.5 px-4 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase inline-flex items-center gap-0.5 ${
                                t.tradeType === 'Buy'
                                  ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                                  : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30'
                              }`}
                            >
                              {t.tradeType === 'Buy' ? (
                                <ArrowUpRight className="w-3 h-3" />
                              ) : (
                                <ArrowDownRight className="w-3 h-3" />
                              )}
                              {t.tradeType}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                            ₹{(t.entryPrice || 0).toLocaleString()}
                          </td>

                          <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                            {t.exitPrice !== undefined && t.exitPrice !== null && t.exitPrice !== ''
                              ? `₹${Number(t.exitPrice).toLocaleString()}`
                              : '-'}
                          </td>

                          <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-800 dark:text-slate-200">
                            {t.quantity || 1}
                          </td>

                          <td className="py-3.5 px-4 text-right font-mono font-black">
                            <span
                              className={
                                isProfit
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : isLoss
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-slate-500'
                              }
                            >
                              {isProfit
                                ? `+₹${pnlVal.toLocaleString()}`
                                : isLoss
                                ? `-₹${Math.abs(pnlVal).toLocaleString()}`
                                : '₹0'}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-center text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                            {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'N/A'}
                          </td>

                          <td className="py-3.5 px-4 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                t.status === 'Open'
                                  ? 'bg-blue-50 text-blue-600 border border-blue-200'
                                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200'
                              }`}
                            >
                              {t.status || 'Closed'}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewTradeModal(t)}
                                className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-500/20 border border-blue-200 dark:border-blue-500/20 transition-all cursor-pointer"
                                title="View Trade Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(t)}
                                className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/20 transition-all cursor-pointer"
                                title="Edit Trade"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteTrade(t._id, t.symbol)}
                                className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 border border-rose-200 dark:border-rose-500/20 transition-all cursor-pointer"
                                title="Delete Trade"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500 gap-2">
                <Briefcase className="w-10 h-10 text-slate-400" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No trades match your search filters</p>
              </div>
            )}
          </>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-[#1F3A2E] text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>
              Page {currentPage} of {totalPages} ({currentList.length} items)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-[#1F3A2E] bg-slate-50 dark:bg-[#0D1B15] hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                <button
                  key={pg}
                  type="button"
                  onClick={() => setCurrentPage(pg)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold cursor-pointer ${
                    currentPage === pg
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-50 dark:bg-[#0D1B15] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#1F3A2E]'
                  }`}
                >
                  {pg}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-[#1F3A2E] bg-slate-50 dark:bg-[#0D1B15] hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* VIEW USER ALL TRADES MODAL                                                */}
      {/* ========================================================================= */}
      {viewUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl max-w-5xl w-full p-4 sm:p-6 shadow-2xl overflow-hidden flex flex-col gap-4 sm:gap-5 max-h-[92vh] animate-in fade-in zoom-in-95 my-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-200 dark:border-[#1F3A2E]">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg sm:text-xl border border-emerald-500/20 shrink-0">
                  <User className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base sm:text-xl font-black text-slate-900 dark:text-white tracking-tight flex flex-wrap items-center gap-1.5 min-w-0">
                    <span className="truncate max-w-[170px] sm:max-w-none" title={viewUserModal.user?.name || 'Trader Details'}>
                      {viewUserModal.user?.name || 'Trader Details'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-[9px] sm:text-[10px] font-extrabold font-mono shrink-0">
                      {viewUserModal.trades.length} Total Trades
                    </span>
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                    Email: <span className="font-bold text-slate-700 dark:text-slate-300 font-mono">{viewUserModal.user?.email || 'N/A'}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setViewUserModal(null)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Quick Unified Executive KPI Banner */}
            <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 dark:from-[#0D1B15] dark:to-[#12231C] text-white border border-slate-800 dark:border-[#1F3A2E] shadow-lg">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-extrabold uppercase text-slate-400 tracking-wider truncate">Total Trades</span>
                  <span className="text-xl sm:text-2xl font-black font-mono text-white truncate">
                    {viewUserModal.trades.length}
                  </span>
                </div>

                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-extrabold uppercase text-slate-400 tracking-wider truncate">Win / Loss</span>
                  <div className="text-xs sm:text-lg font-black font-mono flex items-center gap-1 flex-wrap">
                    <span className="text-emerald-400">{viewUserModal.winningTrades} Wins</span>
                    <span className="text-slate-500">/</span>
                    <span className="text-rose-400">{viewUserModal.losingTrades} Losses</span>
                  </div>
                </div>

                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-extrabold uppercase text-slate-400 tracking-wider truncate">Execution Ratio</span>
                  <div className="text-xs sm:text-lg font-black font-mono text-slate-200 flex items-center gap-1 flex-wrap">
                    <span>{viewUserModal.buyCount} Buy</span>
                    <span className="text-slate-500">·</span>
                    <span>{viewUserModal.sellCount} Sell</span>
                  </div>
                </div>

                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-extrabold uppercase text-slate-300 tracking-wider truncate">Combined Net P&L</span>
                  <span
                    className={`text-lg sm:text-2xl font-black font-mono truncate ${
                      viewUserModal.totalPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {viewUserModal.totalPnL >= 0
                      ? `+₹${viewUserModal.totalPnL.toLocaleString()}`
                      : `-₹${Math.abs(viewUserModal.totalPnL).toLocaleString()}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Trades Breakdown Table */}
            <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[55vh] pr-1">
              <h3 className="text-[11px] sm:text-xs font-black uppercase text-slate-400 tracking-wider">
                Full Execution History ({viewUserModal.trades.length} Records)
              </h3>

              {viewUserModal.trades.length > 0 ? (
                <div className="overflow-x-auto border border-slate-200 dark:border-[#1F3A2E] rounded-xl sm:rounded-2xl">
                  <table className="w-full text-left border-collapse min-w-[650px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-[#1F3A2E] text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50 dark:bg-[#0D1B15]">
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Instrument</th>
                        <th className="py-2.5 px-3 text-center">Type</th>
                        <th className="py-2.5 px-3 text-right">Entry</th>
                        <th className="py-2.5 px-3 text-right">Exit</th>
                        <th className="py-2.5 px-3 text-center">Qty</th>
                        <th className="py-2.5 px-3 text-right">P&L</th>
                        <th className="py-2.5 px-3 text-center">Status</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#1F3A2E] text-xs font-medium">
                      {viewUserModal.trades.map((t) => {
                        const pnlVal = t.pnl || 0;
                        const isProfit = pnlVal > 0;
                        const isLoss = pnlVal < 0;

                        return (
                          <tr key={t._id} className="hover:bg-slate-50/80 dark:hover:bg-[#0D1B15]/60 transition-colors">
                            <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                              {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'N/A'}
                            </td>

                            <td className="py-2.5 px-3 font-mono font-black text-slate-900 dark:text-white">
                              {t.symbol}
                            </td>

                            <td className="py-2.5 px-3 text-center">
                              <span
                                className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                                  t.tradeType === 'Buy'
                                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-600 border border-amber-200'
                                }`}
                              >
                                {t.tradeType}
                              </span>
                            </td>

                            <td className="py-2.5 px-3 text-right font-mono">
                              ₹{(t.entryPrice || 0).toLocaleString()}
                            </td>

                            <td className="py-2.5 px-3 text-right font-mono">
                              {t.exitPrice ? `₹${Number(t.exitPrice).toLocaleString()}` : '-'}
                            </td>

                            <td className="py-2.5 px-3 text-center font-mono font-bold">
                              {t.quantity || 1}
                            </td>

                            <td className="py-2.5 px-3 text-right font-mono font-black">
                              <span
                                className={
                                  isProfit
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : isLoss
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : 'text-slate-500'
                                }
                              >
                                {isProfit
                                  ? `+₹${pnlVal.toLocaleString()}`
                                  : isLoss
                                  ? `-₹${Math.abs(pnlVal).toLocaleString()}`
                                  : '₹0'}
                              </span>
                            </td>

                            <td className="py-2.5 px-3 text-center">
                              <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {t.status || 'Closed'}
                              </span>
                            </td>

                            <td className="py-2.5 px-3 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => setViewTradeModal(t)}
                                  className="p-1 rounded bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer"
                                  title="View Details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditModal(t)}
                                  className="p-1 rounded bg-emerald-50 text-emerald-600 hover:bg-emerald-100 cursor-pointer"
                                  title="Edit Trade"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTrade(t._id, t.symbol)}
                                  className="p-1 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                                  title="Delete Trade"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-slate-400">
                  No trade executions found for this trader.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW TRADE MODAL                                                          */}
      {/* ========================================================================= */}
      {viewTradeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl overflow-hidden flex flex-col gap-4 sm:gap-5 max-h-[92vh] animate-in fade-in zoom-in-95 my-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-200 dark:border-[#1F3A2E]">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-mono font-black text-base sm:text-lg border border-emerald-500/20 shrink-0">
                  {viewTradeModal.symbol?.substring(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base sm:text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2 flex-wrap">
                    <span className="truncate">{viewTradeModal.symbol}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-extrabold uppercase shrink-0 ${
                        viewTradeModal.tradeType === 'Buy'
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                          : 'bg-amber-50 text-amber-600 border border-amber-200'
                      }`}
                    >
                      {viewTradeModal.tradeType}
                    </span>
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                    Trader: <span className="font-bold text-slate-700 dark:text-slate-300">{viewTradeModal.user?.name || 'N/A'}</span> ({viewTradeModal.user?.email || 'N/A'})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setViewTradeModal(null)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Trade Details Grid */}
            <div className="flex flex-col gap-4 overflow-y-auto pr-1">
              {/* Comprehensive Unified Metric Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                <div className="p-3 rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] min-w-0">
                  <span className="text-[9.5px] sm:text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block truncate">Account</span>
                  <span className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-200 mt-0.5 block truncate" title={viewTradeModal.accountName || viewTradeModal.brokerName || 'Primary Account'}>
                    {viewTradeModal.accountName || viewTradeModal.brokerName || 'Primary Account'}
                  </span>
                </div>

                <div className="p-3 rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] min-w-0">
                  <span className="text-[9.5px] sm:text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block truncate">Status</span>
                  <span className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                    {viewTradeModal.status || 'Closed'}
                  </span>
                </div>

                <div className="p-3 rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] min-w-0">
                  <span className="text-[9.5px] sm:text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block truncate">Stop Loss</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                    {viewTradeModal.stopLoss ? `₹${viewTradeModal.stopLoss}` : 'N/A'}
                  </span>
                </div>

                <div className="p-3 rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] min-w-0">
                  <span className="text-[9.5px] sm:text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block truncate">Entry Price & Qty</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                    ₹{viewTradeModal.entryPrice} ({viewTradeModal.quantity || 1} Qty)
                  </span>
                </div>

                <div className="p-3 rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] min-w-0">
                  <span className="text-[9.5px] sm:text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block truncate">Exit Price & Qty</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                    {viewTradeModal.exitPrice ? `₹${viewTradeModal.exitPrice}` : 'N/A'}
                  </span>
                </div>

                <div className="p-3 rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] min-w-0">
                  <span className="text-[9.5px] sm:text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block truncate">Entry Date</span>
                  <span className="text-xs sm:text-sm font-black font-mono text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                    {viewTradeModal.createdAt ? new Date(viewTradeModal.createdAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>

              {/* Financial Metrics (P&L Breakdown) - 2 Cols on Mobile, 3 Cols on Desktop */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] min-w-0">
                  <span className="text-[9.5px] sm:text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block truncate">Gross P&L</span>
                  <span className="text-sm sm:text-base font-black font-mono text-slate-800 dark:text-slate-200 mt-1 block truncate">
                    ₹{(viewTradeModal.pnl || 0) + (viewTradeModal.brokerage || 0)}
                  </span>
                </div>

                <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] min-w-0">
                  <span className="text-[9.5px] sm:text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block truncate">Brokerage / Charges</span>
                  <span className="text-sm sm:text-base font-black font-mono text-slate-800 dark:text-slate-200 mt-1 block truncate">
                    ₹{viewTradeModal.brokerage || 0}
                  </span>
                </div>

                <div className="col-span-2 sm:col-span-1 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 min-w-0">
                  <span className="text-[9.5px] sm:text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block truncate">Net P&L</span>
                  <span
                    className={`text-sm sm:text-base font-black font-mono mt-1 block truncate ${
                      (viewTradeModal.pnl || 0) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {(viewTradeModal.pnl || 0) >= 0
                      ? `+₹${(viewTradeModal.pnl || 0).toLocaleString()}`
                      : `-₹${Math.abs(viewTradeModal.pnl || 0).toLocaleString()}`}
                  </span>
                </div>
              </div>

              {/* Psychological & Remark */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
                    <Smile className="w-3.5 h-3.5 text-emerald-500" /> Trader Mood
                  </span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 block">
                    {viewTradeModal.mood || 'Disciplined / Calm'}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-500" /> Risk / Reward Ratio
                  </span>
                  <span className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200 mt-1 block">
                    {viewTradeModal.riskReward || '1 : 2.5'}
                  </span>
                </div>
              </div>

              {/* Trade Remark */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] flex flex-col gap-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Trade Remark / Notes</span>
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                  {viewTradeModal.remark || 'No specific remarks recorded for this trade execution.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* EDIT TRADE MODAL                                                          */}
      {/* ========================================================================= */}
      {editTradeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] rounded-3xl max-w-lg w-full p-6 shadow-2xl overflow-hidden flex flex-col gap-5 animate-in fade-in zoom-in-95 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-[#1F3A2E]">
              <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <Edit className="w-5 h-5 text-emerald-500" />
                <span>Edit System Trade</span>
              </h2>
              <button
                type="button"
                onClick={() => setEditTradeModal(null)}
                className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditTrade} className="flex flex-col gap-4 max-h-[75vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Instrument Symbol</label>
                  <input
                    type="text"
                    value={editForm.symbol}
                    onChange={(e) => setEditForm({ ...editForm, symbol: e.target.value })}
                    required
                    className="bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Trade Type</label>
                  <select
                    value={editForm.tradeType}
                    onChange={(e) => setEditForm({ ...editForm, tradeType: e.target.value })}
                    className="bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Buy">Buy</option>
                    <option value="Sell">Sell</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Entry Price</label>
                  <input
                    type="number"
                    step="any"
                    value={editForm.entryPrice}
                    onChange={(e) => setEditForm({ ...editForm, entryPrice: e.target.value })}
                    required
                    className="bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Exit Price</label>
                  <input
                    type="number"
                    step="any"
                    value={editForm.exitPrice}
                    onChange={(e) => setEditForm({ ...editForm, exitPrice: e.target.value })}
                    className="bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Quantity</label>
                  <input
                    type="number"
                    value={editForm.quantity}
                    onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                    required
                    className="bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold uppercase text-slate-500">P&L Amount (₹)</label>
                  <input
                    type="number"
                    step="any"
                    value={editForm.pnl}
                    onChange={(e) => setEditForm({ ...editForm, pnl: e.target.value })}
                    required
                    className="bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold uppercase text-slate-500">Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Closed">Closed</option>
                    <option value="Open">Open</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold uppercase text-slate-500">Trade Remark</label>
                <textarea
                  rows={3}
                  value={editForm.remark}
                  onChange={(e) => setEditForm({ ...editForm, remark: e.target.value })}
                  className="bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={savingEdit}
                className="w-full mt-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
              >
                <Save className="w-4 h-4" />
                <span>{savingEdit ? 'Saving Trade...' : 'Save Changes'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTradesPage;
