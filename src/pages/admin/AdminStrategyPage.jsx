import React, { useState, useEffect } from 'react';
import {
  ListChecks,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  Sliders,
  ShieldCheck,
  Search,
  Filter,
  Layers,
  Sparkles,
  RefreshCw,
  Check,
  X,
  AlertCircle,
  Hash,
  AlignLeft,
  ChevronDown,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../../services/api';

const SEGMENTS = [
  'Stock/F&O',
  'Stocks',
  'F&O',
  'Commodity',
  'Forex',
  'Crypto',
  'All Segments',
];

const AdminStrategyPage = () => {
  const [strategies, setStrategies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL'); // ALL, ADMIN, USER, ACTIVE, INACTIVE

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [riskRewardRatio, setRiskRewardRatio] = useState('1:2');
  const [segment, setSegment] = useState('Stocks');
  const [status, setStatus] = useState('active');

  // Conditions & Rules Arrays
  const [conditions, setConditions] = useState([]);
  const [newConditionInput, setNewConditionInput] = useState('');
  const [rules, setRules] = useState([]);
  const [newRuleInput, setNewRuleInput] = useState('');

  const [saving, setSaving] = useState(false);

  // Fetch Strategies for Admin
  const fetchStrategies = async () => {
    setLoading(true);
    try {
      const response = await API.get('/admin/strategies');
      if (response.data && response.data.strategies) {
        setStrategies(response.data.strategies);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch strategies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStrategies();
  }, []);

  // Open Modal for Creating Strategy
  const handleOpenCreateModal = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setRiskRewardRatio('1:2');
    setSegment('Stocks');
    setStatus('active');
    setConditions([]);
    setNewConditionInput('');
    setRules([]);
    setNewRuleInput('');
    setIsModalOpen(true);
  };

  // Open Modal for Editing Strategy
  const handleOpenEditModal = (strat) => {
    setEditingId(strat._id);
    setName(strat.name || '');
    setDescription(strat.description || '');
    setRiskRewardRatio(strat.riskRewardRatio || '1:2');
    setSegment(strat.segment || 'Stocks');
    setStatus(strat.status || (strat.isActive ? 'active' : 'inactive'));
    setConditions(strat.conditions ? [...strat.conditions] : []);
    setNewConditionInput('');
    setRules(strat.rules ? [...strat.rules] : []);
    setNewRuleInput('');
    setIsModalOpen(true);
  };

  // Condition Handlers
  const handleAddCondition = () => {
    if (!newConditionInput.trim()) {
      toast.error('Please enter a condition text');
      return;
    }
    setConditions([...conditions, newConditionInput.trim()]);
    setNewConditionInput('');
  };

  const handleRemoveCondition = (index) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  // Rule Handlers
  const handleAddRule = () => {
    if (!newRuleInput.trim()) {
      toast.error('Please enter a rule text');
      return;
    }
    setRules([...rules, newRuleInput.trim()]);
    setNewRuleInput('');
  };

  const handleRemoveRule = (index) => {
    setRules(rules.filter((_, i) => i !== index));
  };

  // Form Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Strategy Name is required');
      return;
    }

    setSaving(true);
    const payload = {
      name: name.trim(),
      description: description.trim(),
      riskRewardRatio,
      segment,
      status,
      conditions,
      rules,
    };

    try {
      if (editingId) {
        await API.put(`/admin/strategies/${editingId}`, payload);
        toast.success('Strategy updated successfully!');
      } else {
        await API.post('/admin/strategies', payload);
        toast.success('Predefined Admin Strategy created!');
      }
      setIsModalOpen(false);
      fetchStrategies();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save strategy');
    } finally {
      setSaving(false);
    }
  };

  // Toggle Active/Inactive Status
  const handleToggleStatus = async (strat) => {
    try {
      const response = await API.patch(`/admin/strategies/${strat._id}/status`);
      toast.success(response.data?.message || 'Status updated');
      fetchStrategies();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  // Delete Strategy
  const handleDelete = async (id, stratName) => {
    if (window.confirm(`Are you sure you want to delete strategy "${stratName}"?`)) {
      try {
        await API.delete(`/admin/strategies/${id}`);
        toast.success('Strategy deleted successfully');
        fetchStrategies();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete strategy');
      }
    }
  };

  // Filtering Logic
  const filteredStrategies = strategies.filter((strat) => {
    const matchesSearch =
      strat.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      strat.description?.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeFilter === 'ADMIN') return strat.source === 'ADMIN';
    if (activeFilter === 'USER') return strat.source === 'USER';
    if (activeFilter === 'ACTIVE') return strat.status === 'active' || strat.isActive;
    if (activeFilter === 'INACTIVE') return strat.status === 'inactive' || !strat.isActive;
    return true;
  });

  const totalCount = strategies.length;
  const adminCount = strategies.filter((s) => s.source === 'ADMIN').length;
  const userCount = strategies.filter((s) => s.source === 'USER').length;
  const activeAdminCount = strategies.filter((s) => s.source === 'ADMIN' && (s.status === 'active' || s.isActive)).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto flex flex-col gap-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-[#1F3A2E] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <ListChecks className="w-5 h-5 stroke-[2.5]" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Strategy & Rule Management
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium leading-relaxed">
            Manage admin predefined strategies (auto-shared with all users) and view custom user strategies.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-extrabold text-xs sm:text-sm px-5 py-3 rounded-xl shadow-md shadow-emerald-600/20 active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add Predefined Strategy</span>
        </button>
      </div>

      {/* Stats Quick Cards (Uniform Height & Mobile Responsive Typography) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
        <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-3.5 sm:p-4 shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-extrabold text-slate-400 uppercase tracking-wider block leading-tight">Total Strategies</span>
          <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1 block">{totalCount}</span>
        </div>

        <div className="bg-white dark:bg-[#0D1B15] border border-emerald-200/80 dark:border-emerald-900/50 rounded-2xl p-3.5 sm:p-4 shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block leading-tight">Admin Predefined</span>
          <span className="text-xl sm:text-2xl font-black text-emerald-700 dark:text-emerald-300 mt-1 block">{adminCount}</span>
        </div>

        <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-3.5 sm:p-4 shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-extrabold text-purple-600 dark:text-purple-400 uppercase tracking-wider block leading-tight">User Custom</span>
          <span className="text-xl sm:text-2xl font-black text-purple-700 dark:text-purple-300 mt-1 block">{userCount}</span>
        </div>

        <div className="bg-white dark:bg-[#0D1B15] border border-teal-200/80 dark:border-teal-900/50 rounded-2xl p-3.5 sm:p-4 shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-extrabold text-teal-600 dark:text-teal-400 uppercase tracking-wider block leading-tight">Active Admin</span>
          <span className="text-xl sm:text-2xl font-black text-teal-700 dark:text-teal-300 mt-1 block">{activeAdminCount}</span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-3 shadow-2xs">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search strategies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        {/* Filter Pills with Horizontal Touch Scroll */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 custom-scrollbar max-w-full">
          {[
            { id: 'ALL', label: 'All' },
            { id: 'ADMIN', label: 'Admin Predefined' },
            { id: 'USER', label: 'User Custom' },
            { id: 'ACTIVE', label: 'Active' },
            { id: 'INACTIVE', label: 'Inactive' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                activeFilter === tab.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-[#12231C] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Strategies List Table / Gallery */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 font-medium">Loading strategies...</div>
      ) : filteredStrategies.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl">
          <ListChecks className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">No strategies found</h3>
          <p className="text-xs text-slate-400 mt-1">Try adjusting search or filter criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredStrategies.map((strat) => {
            const isAdmin = strat.source === 'ADMIN';
            const isActive = strat.status === 'active' || strat.isActive;
            const condCount = strat.conditions ? strat.conditions.length : 0;
            const ruleCount = strat.rules ? strat.rules.length : 0;

            return (
              <div
                key={strat._id}
                className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-5 shadow-2xs flex flex-col justify-between gap-4 hover:border-emerald-300 dark:hover:border-emerald-800 transition-all"
              >
                <div className="flex flex-col gap-2.5">
                  {/* Card Header: Title & Badges */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col min-w-0">
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                        {strat.name}
                      </h3>
                      <span className="text-[11px] text-slate-400 font-medium truncate">
                        Segment: {strat.segment || 'Stocks'} • R:R: {strat.riskRewardRatio || '1:2'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Source Badge */}
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wide ${
                          isAdmin
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-400 border border-purple-200 dark:border-purple-800'
                        }`}
                      >
                        {isAdmin ? 'ADMIN (Predefined)' : 'USER (Custom)'}
                      </span>

                      {/* Status Badge */}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400'
                        }`}
                      >
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  {strat.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 font-medium">
                      {strat.description}
                    </p>
                  )}

                  {/* Conditions & Rules Pill Summary */}
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-[#12231C] p-2.5 rounded-xl border border-slate-100 dark:border-[#1F3A2E]">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Conditions</span>
                      <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                        {condCount} {condCount === 1 ? 'Condition' : 'Conditions'}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Rules</span>
                      <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                        {ruleCount} {ruleCount === 1 ? 'Rule' : 'Rules'}
                      </span>
                    </div>
                  </div>

                  {/* Expandable Preview of Conditions & Rules */}
                  {condCount > 0 && (
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Sample Conditions:</span>
                      <div className="flex flex-col gap-0.5">
                        {strat.conditions.slice(0, 2).map((c, i) => (
                          <span key={i} className="text-[11px] text-slate-700 dark:text-slate-300 font-medium truncate flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-[#1F3A2E]">
                  <span className="text-[10px] text-slate-400 font-medium">
                    Created: {new Date(strat.createdAt).toLocaleDateString()}
                  </span>

                  <div className="flex items-center gap-2">
                    {/* Toggle Active Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(strat)}
                      className={`text-xs font-bold px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                        isActive
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400'
                      }`}
                    >
                      {isActive ? 'Deactivate' : 'Activate'}
                    </button>

                    {/* Edit Strategy */}
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(strat)}
                      className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-[#12231C] rounded-lg transition-colors cursor-pointer"
                      title="Edit Strategy"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {/* Delete Strategy */}
                    <button
                      type="button"
                      onClick={() => handleDelete(strat._id, strat.name)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                      title="Delete Strategy"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT ADMIN STRATEGY MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] rounded-3xl p-4 sm:p-6 max-w-2xl w-full shadow-2xl flex flex-col gap-4 sm:gap-5 my-6 max-h-[92vh] overflow-y-auto custom-scrollbar">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[#1F3A2E]">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
                  <Sliders className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                    {editingId ? 'Edit Predefined Strategy' : 'Add Predefined Admin Strategy'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5 leading-normal">
                    Predefined strategies automatically show up in every user's strategy selection list.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Row 1: Strategy Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Strategy Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Breakout Strategy, Trend Following..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* Row 2: Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">Description</label>
                <textarea
                  rows={2}
                  placeholder="Overview logic & execution trigger..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none leading-relaxed"
                />
              </div>

              {/* Row 3: Segment, Risk Reward & Status (Responsive 2-col on Mobile, 3-col on Desktop) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">Segment</label>
                  <select
                    value={segment}
                    onChange={(e) => setSegment(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                  >
                    {SEGMENTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">Target R:R</label>
                  <input
                    type="text"
                    placeholder="e.g. 1:2"
                    value={riskRewardRatio}
                    onChange={(e) => setRiskRewardRatio(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-semibold font-mono text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                  >
                    <option value="active">Active (Visible to users)</option>
                    <option value="inactive">Inactive (Hidden from users)</option>
                  </select>
                </div>
              </div>

              {/* Conditions Section */}
              <div className="flex flex-col gap-2 p-3 sm:p-3.5 bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 sm:gap-2">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    Conditions ({conditions.length})
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">Triggers / Setup requirements</span>
                </div>

                {/* Condition List */}
                <div className="flex flex-col gap-1.5">
                  {conditions.map((cond, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-xs font-semibold text-slate-800 dark:text-slate-200"
                    >
                      <span className="truncate">
                        <strong className="text-emerald-600 mr-1.5">#{idx + 1}</strong>
                        {cond}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCondition(idx)}
                        className="text-rose-500 hover:bg-rose-50 p-1 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Condition Input */}
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    placeholder="e.g. Price breaks resistance..."
                    value={newConditionInput}
                    onChange={(e) => setNewConditionInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCondition();
                      }
                    }}
                    className="flex-1 min-w-0 bg-white dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCondition}
                    className="px-3 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-500 transition-colors cursor-pointer shrink-0"
                  >
                    + Condition
                  </button>
                </div>
              </div>

              {/* Rules Section */}
              <div className="flex flex-col gap-2 p-3 sm:p-3.5 bg-slate-50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 sm:gap-2">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    Execution Rules ({rules.length})
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">Discipline / Risk Rules</span>
                </div>

                {/* Rules List */}
                <div className="flex flex-col gap-1.5">
                  {rules.map((rule, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-xs font-semibold text-slate-800 dark:text-slate-200"
                    >
                      <span className="truncate">
                        <strong className="text-purple-600 mr-1.5">Rule {idx + 1}:</strong>
                        {rule}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveRule(idx)}
                        className="text-rose-500 hover:bg-rose-50 p-1 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Rule Input */}
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    placeholder="e.g. Enter after candle close..."
                    value={newRuleInput}
                    onChange={(e) => setNewRuleInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddRule();
                      }
                    }}
                    className="flex-1 min-w-0 bg-white dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddRule}
                    className="px-3 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs hover:bg-purple-500 transition-colors cursor-pointer shrink-0"
                  >
                    + Rule
                  </button>
                </div>
              </div>

              {/* Submit / Cancel Buttons */}
              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 sm:gap-3 pt-3 border-t border-slate-100 dark:border-[#1F3A2E]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-[#12231C] transition-colors text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-md shadow-emerald-600/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50 text-center"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Strategy' : 'Save Strategy'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStrategyPage;
