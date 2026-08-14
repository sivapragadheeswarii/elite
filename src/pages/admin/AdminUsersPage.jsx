import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import {
  Users,
  Search,
  RefreshCw,
  Trash2,
  UserX,
  UserCheck,
  Filter,
  Eye,
  Edit,
  Ban,
  CheckCircle,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Briefcase,
  Calendar,
  Mail,
  Phone,
  Activity,
  Award,
  Save,
  ArrowLeft,
  Crown,
  Sparkles,
  Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminUsersPage = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'Active' | 'Blocked'

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal States
  const [viewUserModal, setViewUserModal] = useState(null); // User object or details
  const [viewUserLoading, setViewUserLoading] = useState(false);
  const [editUserModal, setEditUserModal] = useState(null); // User object to edit
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    mobileNumber: '',
    status: 'Active',
    password: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Subscription Modal State
  const [subUserModal, setSubUserModal] = useState(null);
  const [subForm, setSubForm] = useState({
    subscriptionStatus: 'free_trial',
    subscriptionPlan: '1 Year Free Trial',
    subscriptionAmount: 0,
    extendDays: '',
  });
  const [savingSub, setSavingSub] = useState(false);

  const fetchUsers = async () => {
    try {
      setRefreshing(true);
      const res = await API.get('/admin/users');
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch users list');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filtered Users List
  const filteredUsers = users.filter((u) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      u.name?.toLowerCase().includes(query) ||
      u.email?.toLowerCase().includes(query) ||
      (u.mobileNumber && u.mobileNumber.includes(query));

    const userStatus = u.status || (u.isBlocked ? 'Blocked' : 'Active');
    const matchesStatus =
      statusFilter === 'all' ||
      userStatus.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  // Pagination Calculations
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset pagination when search/filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  // Action: Open View User Modal
  const handleOpenViewModal = async (userId) => {
    try {
      setViewUserLoading(true);
      const res = await API.get(`/admin/users/${userId}`);
      if (res.data.success) {
        setViewUserModal(res.data);
      }
    } catch (err) {
      toast.error('Failed to load user details');
    } finally {
      setViewUserLoading(false);
    }
  };

  // Action: Open Edit User Modal
  const handleOpenEditModal = (user) => {
    setEditUserModal(user);
    setEditForm({
      name: user.name || '',
      email: user.email || '',
      mobileNumber: user.mobileNumber || '',
      status: user.status || (user.isBlocked ? 'Blocked' : 'Active'),
      password: '',
    });
  };

  // Action: Save Edit User
  const handleSaveEditUser = async (e) => {
    e.preventDefault();
    if (!editUserModal) return;

    try {
      setSavingEdit(true);
      const res = await API.put(`/admin/users/${editUserModal._id}`, editForm);
      if (res.data.success) {
        toast.success(`User "${editForm.name}" updated successfully`);
        setEditUserModal(null);
        fetchUsers();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user');
    } finally {
      setSavingEdit(false);
    }
  };

  // Action: Toggle Block / Unblock User
  const handleToggleBlock = async (userId, userName, currentBlocked) => {
    const willBlock = !currentBlocked;
    const actionText = willBlock ? 'block' : 'unblock';

    if (window.confirm(`Are you sure you want to ${actionText} user "${userName}"?`)) {
      try {
        const res = await API.patch(`/admin/users/${userId}/block`, { block: willBlock });
        if (res.data.success) {
          toast.success(`User "${userName}" has been ${willBlock ? 'blocked' : 'unblocked'}`);
          setUsers(
            users.map((u) =>
              u._id === userId
                ? {
                    ...u,
                    isBlocked: willBlock,
                    status: willBlock ? 'Blocked' : 'Active',
                  }
                : u
            )
          );
        }
      } catch (err) {
        toast.error(err.response?.data?.message || `Failed to ${actionText} user`);
      }
    }
  };

  // Action: Delete User
  const handleDeleteUser = async (userId, userName, role) => {
    if (role === 'admin') {
      toast.error('System Admin accounts cannot be deleted');
      return;
    }

    if (
      window.confirm(
        `Are you sure you want to permanently delete user "${userName}" and all their trades and accounts?`
      )
    ) {
      try {
        const res = await API.delete(`/admin/users/${userId}`);
        if (res.data.success) {
          toast.success(`User "${userName}" deleted successfully`);
          setUsers(users.filter((u) => u._id !== userId));
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  // Action: Open Subscription Modal
  const handleOpenSubModal = (user) => {
    setSubUserModal(user);
    setSubForm({
      subscriptionStatus: user.subscriptionStatus || 'free_trial',
      subscriptionPlan: user.subscriptionPlan || '1 Year Free Trial',
      subscriptionAmount: user.subscriptionAmount || 0,
      extendDays: '',
    });
  };

  // Action: Save Subscription Changes (Edit status, plan name, amount, or extend days)
  const handleSaveSubscription = async (e) => {
    if (e) e.preventDefault();
    if (!subUserModal) return;

    try {
      setSavingSub(true);
      const res = await API.put(`/admin/users/${subUserModal._id}`, subForm);
      if (res.data.success) {
        toast.success(`Subscription updated for "${subUserModal.name}"`);
        setSubUserModal(null);
        fetchUsers();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update subscription');
    } finally {
      setSavingSub(false);
    }
  };

  // Action: Remove / Cancel Subscription Plan
  const handleRemoveSubscription = async () => {
    if (!subUserModal) return;
    if (
      window.confirm(
        `Are you sure you want to REMOVE / CANCEL subscription for user "${subUserModal.name}"?`
      )
    ) {
      try {
        setSavingSub(true);
        const res = await API.put(`/admin/users/${subUserModal._id}`, {
          removeSubscription: true,
        });
        if (res.data.success) {
          toast.success(`Subscription removed for "${subUserModal.name}"`);
          setSubUserModal(null);
          fetchUsers();
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to remove subscription');
      } finally {
        setSavingSub(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
        <p className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
          Loading User Management Portal...
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-6 max-w-7xl mx-auto w-full font-sans pb-16 px-1 sm:px-0">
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
              User Accounts & Profiles
            </h1>
            <p className="text-[9.5px] sm:text-xs text-slate-500 dark:text-slate-400 leading-normal truncate">
              Manage trader accounts, monitor metrics, and permissions.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchUsers}
          disabled={refreshing}
          className="px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-400 font-extrabold text-[10px] sm:text-xs flex items-center justify-center gap-1 transition-all cursor-pointer w-fit shrink-0 active:scale-95 shadow-2xs"
        >
          <RefreshCw className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Main Table Card */}
      <div className="flex flex-col gap-3.5 sm:gap-4 bg-white dark:bg-[#07120D] border border-slate-200/90 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-xl overflow-hidden">
        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-slate-200/80 dark:border-[#1F3A2E]">
          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 shrink-0" /> Status:
            </span>
            {['all', 'Active', 'Blocked'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer capitalize ${
                  statusFilter === st
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-[#0D1B15] text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-[#12231C]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative flex items-center w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none shrink-0" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-900 dark:text-slate-200 text-xs rounded-xl pl-9 pr-4 py-2 font-medium focus:outline-none focus:border-emerald-500 w-full"
            />
          </div>
        </div>

        {/* User Table - Horizontal Scroll Guaranteed */}
        {paginatedUsers.length > 0 ? (
          <div className="overflow-x-auto -mx-3.5 sm:mx-0 px-3.5 sm:px-0">
            <table className="w-full text-left border-collapse min-w-[750px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#1F3A2E] text-[9px] sm:text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50/80 dark:bg-[#0D1B15]">
                  <th className="py-2.5 px-3 rounded-l-lg">User Name</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3 text-center">Subscription</th>
                  <th className="py-2.5 px-3 text-center">Total Trades</th>
                  <th className="py-2.5 px-3 text-right">Total P&L</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3">Joined Date</th>
                  <th className="py-2.5 px-3 text-right rounded-r-lg">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1F3A2E] text-[11px] sm:text-xs">
                {paginatedUsers.map((u) => {
                  const isBlocked = u.isBlocked || u.status === 'Blocked';
                  const userPnL = u.totalPnL || 0;
                  const createdAt = u.createdAt ? new Date(u.createdAt) : new Date();
                  const expiresAt = u.subscriptionExpiresAt ? new Date(u.subscriptionExpiresAt) : new Date(createdAt.getTime() + 365 * 24 * 60 * 60 * 1000);
                  const daysLeft = Math.max(0, Math.ceil((expiresAt - new Date()) / (1000 * 60 * 60 * 24)));

                  return (
                    <tr
                      key={u._id}
                      className="hover:bg-slate-50/80 dark:hover:bg-[#0D1B15]/60 transition-colors"
                    >
                      {/* User Name */}
                      <td className="py-2.5 px-3 font-black text-slate-900 dark:text-white max-w-[150px] truncate">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-extrabold text-xs flex items-center justify-center shrink-0">
                            {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="font-bold text-slate-900 dark:text-white truncate">
                              {u.name}
                            </span>
                            {u.role === 'admin' && (
                              <span className="text-[8px] sm:text-[9px] font-extrabold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                                ADMIN ACCOUNT
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 font-mono text-[10px] sm:text-[11px] max-w-[170px] truncate" title={u.email}>
                        {u.email}
                      </td>

                      {/* Subscription */}
                      <td className="py-2.5 px-3 text-center">
                        {u.role === 'admin' ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[9px] font-black uppercase">Admin</span>
                        ) : u.subscriptionStatus === 'lifetime' ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[9px] font-black uppercase inline-flex items-center gap-1"><Crown className="w-3 h-3 text-amber-500" /> Lifetime</span>
                        ) : u.subscriptionStatus === 'active' ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[9px] font-black uppercase inline-flex items-center gap-1"><Sparkles className="w-3 h-3 text-emerald-500" /> Prem ({daysLeft}d)</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-[9px] font-black uppercase inline-flex items-center gap-1">🎁 {daysLeft}d Trial</span>
                        )}
                      </td>

                      {/* Total Trades */}
                      <td className="py-2.5 px-3 text-center font-mono font-black text-slate-800 dark:text-slate-200">
                        {u.totalTrades || 0}
                      </td>

                      {/* Total P&L */}
                      <td className="py-2.5 px-3 text-right font-mono font-black">
                        <span className={userPnL > 0 ? 'text-emerald-600 dark:text-emerald-400' : userPnL < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500'}>
                          {userPnL >= 0 ? `+₹${userPnL.toLocaleString()}` : `-₹${Math.abs(userPnL.toLocaleString())}`}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-2.5 px-3 text-center">
                        {isBlocked ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 text-[9px] sm:text-[10px] font-black uppercase inline-flex items-center gap-1">
                            <Ban className="w-3 h-3" /> Blocked
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-[9px] sm:text-[10px] font-black uppercase inline-flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Active
                          </span>
                        )}
                      </td>

                      {/* Joined Date */}
                      <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 font-mono text-[10px] sm:text-[11px]">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                      </td>

                      {/* Actions */}
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {u.role !== 'admin' && (
                            <button type="button" onClick={() => handleOpenSubModal(u)} className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20" title="Manage Subscription">
                              <Crown className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button type="button" onClick={() => handleOpenViewModal(u._id)} className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20" title="View Details">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => handleOpenEditModal(u)} className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20" title="Edit">
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          {u.role !== 'admin' && (
                            <button type="button" onClick={() => handleToggleBlock(u._id, u.name, isBlocked)} className={`p-1.5 rounded-lg border ${isBlocked ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-amber-50 text-amber-600 border-amber-200'}`}>
                              <Ban className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {u.role !== 'admin' && (
                            <button type="button" onClick={() => handleDeleteUser(u._id, u.name, u.role)} className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-center text-slate-500 gap-2">
            <UserX className="w-8 h-8 text-slate-400" />
            <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">No users match your criteria</p>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-[#1F3A2E] text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Showing Page {currentPage} of {totalPages} ({filteredUsers.length} Users)</span>
            <div className="flex items-center gap-1.5">
              <button disabled={currentPage === 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} className="p-1.5 rounded-lg border border-slate-200 dark:border-[#1F3A2E] bg-slate-50 dark:bg-[#0D1B15] disabled:opacity-40">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                <button key={pg} onClick={() => setCurrentPage(pg)} className={`w-7 h-7 rounded-lg text-xs font-bold ${currentPage === pg ? 'bg-emerald-500 text-white' : 'bg-slate-50 dark:bg-[#0D1B15] text-slate-700 dark:text-slate-300 border'}`}>
                  {pg}
                </button>
              ))}
              <button disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} className="p-1.5 rounded-lg border border-slate-200 dark:border-[#1F3A2E] bg-slate-50 dark:bg-[#0D1B15] disabled:opacity-40">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* VIEW USER DETAILS MODAL */}
      {viewUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl max-w-3xl w-full p-4 sm:p-6 shadow-2xl flex flex-col gap-4 sm:gap-6 max-h-[92vh] my-auto">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-[#1F3A2E]">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center text-xl font-black border border-emerald-500/20">
                  {viewUserModal.user?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white truncate">{viewUserModal.user?.name}</h2>
                  <p className="text-xs text-slate-500 font-mono">{viewUserModal.user?.email}</p>
                </div>
              </div>
              <button onClick={() => setViewUserModal(null)} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><X className="w-5 h-5" /></button>
            </div>
          </div>
        </div>
      )}

      {/* MANAGE SUBSCRIPTION PLAN MODAL */}
      {subUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl flex flex-col gap-4 sm:gap-5 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-[#1F3A2E]">
              <div className="flex items-center gap-2 min-w-0">
                <Crown className="w-5 h-5 text-amber-500 shrink-0" />
                <div className="flex flex-col min-w-0">
                  <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white truncate">Manage Subscription</h2>
                  <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">{subUserModal.name} ({subUserModal.email})</p>
                </div>
              </div>
              <button
                onClick={() => setSubUserModal(null)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-[#12231C] text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSubscription} className="flex flex-col gap-3 sm:gap-4">
              {/* Subscription Status Dropdown */}
              <div className="flex flex-col gap-1">
                <label className="text-[10.5px] sm:text-xs font-bold text-slate-700 dark:text-slate-300">
                  Subscription Status
                </label>
                <select
                  value={subForm.subscriptionStatus}
                  onChange={(e) => setSubForm({ ...subForm, subscriptionStatus: e.target.value })}
                  className="bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] text-slate-900 dark:text-white rounded-xl px-3 py-2.5 text-xs font-bold focus:ring-2 focus:ring-amber-500 outline-none"
                >
                  <option value="free_trial">1-Year Free Trial</option>
                  <option value="active">Active Premium</option>
                  <option value="lifetime">Lifetime Pro</option>
                  <option value="expired">Expired / Cancelled</option>
                </select>
              </div>

              {/* Plan Title & Badge Name */}
              <div className="flex flex-col gap-1">
                <label className="text-[10.5px] sm:text-xs font-bold text-slate-700 dark:text-slate-300">
                  Plan Badge Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1 Year Free Trial, Annual Pro Pass"
                  value={subForm.subscriptionPlan}
                  onChange={(e) => setSubForm({ ...subForm, subscriptionPlan: e.target.value })}
                  className="bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] text-slate-900 dark:text-white rounded-xl px-3 py-2.5 text-xs font-medium focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              {/* Plan Amount (₹) */}
              <div className="flex flex-col gap-1">
                <label className="text-[10.5px] sm:text-xs font-bold text-slate-700 dark:text-slate-300">
                  Plan Amount / Price (₹)
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={subForm.subscriptionAmount}
                  onChange={(e) => setSubForm({ ...subForm, subscriptionAmount: e.target.value })}
                  className="bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] text-slate-900 dark:text-white rounded-xl px-3 py-2.5 text-xs font-mono font-bold focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              {/* Quick Extension Presets */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10.5px] sm:text-xs font-bold text-slate-700 dark:text-slate-300">
                  Extend Plan Duration
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubForm({
                        ...subForm,
                        subscriptionStatus: 'active',
                        subscriptionPlan: 'Annual Pro Pass (₹1,999)',
                        subscriptionAmount: 1999,
                        extendDays: 365,
                      });
                    }}
                    className="py-2 px-2.5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-xl text-[10.5px] font-bold text-left hover:bg-emerald-100 transition-colors"
                  >
                    +1 Year Pro Pass
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSubForm({
                        ...subForm,
                        subscriptionStatus: 'lifetime',
                        subscriptionPlan: 'Lifetime VIP Pass (₹4,999)',
                        subscriptionAmount: 4999,
                      });
                    }}
                    className="py-2 px-2.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 rounded-xl text-[10.5px] font-bold text-left hover:bg-amber-100 transition-colors"
                  >
                    Grant Lifetime VIP
                  </button>
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-2 pt-3 border-t border-slate-200 dark:border-[#1F3A2E]">
                <button
                  type="submit"
                  disabled={savingSub}
                  className="w-full sm:flex-1 py-2.5 sm:py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-black text-xs transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {savingSub ? 'Updating...' : 'Save Plan Changes'}
                </button>

                {/* Remove Subscription Option */}
                <button
                  type="button"
                  disabled={savingSub}
                  onClick={handleRemoveSubscription}
                  className="w-full sm:w-auto px-4 py-2.5 sm:py-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white font-extrabold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                  title="Revoke / Remove Subscription Plan"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Plan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER DETAILS MODAL */}
      {editUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] rounded-3xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-5 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-lg font-black">Edit User</h2>
              <button onClick={() => setEditUserModal(null)} className="p-2"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveEditUser} className="flex flex-col gap-4">
              <input type="text" value={editForm.name} onChange={(e) => setEditForm({...editForm, name: e.target.value})} className="border rounded-xl px-3.5 py-2.5 text-xs" />
              <input type="email" value={editForm.email} onChange={(e) => setEditForm({...editForm, email: e.target.value})} className="border rounded-xl px-3.5 py-2.5 text-xs" />
              <button type="submit" disabled={savingEdit} className="w-full py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs">Save Changes</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
