import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  fetchStrategies,
  createStrategy,
  updateStrategy,
  deleteStrategy,
} from '../../redux/slices/strategySlice';
import {
  ChevronLeft,
  SlidersHorizontal,
  Hash,
  ChevronDown,
  AlignLeft,
  FileEdit,
  ListChecks,
  Plus,
  Trash2,
  CheckCircle2,
  Check,
  Compass,
  Layers,
  BookOpen,
  Edit3,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';

const SEGMENTS = [
  'Stock/F&O',
  'Stocks',
  'F&O',
  'Commodity',
  'Forex',
  'Crypto',
  'All Segments',
];

const StrategyBuilderPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const { strategies, loading } = useSelector((state) => state.strategy);

  const [editingId, setEditingId] = useState(null);

  // Form States
  const [name, setName] = useState('');
  const [riskRewardRatio, setRiskRewardRatio] = useState('');
  const [segment, setSegment] = useState('Stock/F&O');
  const [description, setDescription] = useState('');
  const [rules, setRules] = useState([]);
  
  // Rule Input state inside form
  const [showRuleInput, setShowRuleInput] = useState(false);
  const [newRuleText, setNewRuleText] = useState('');

  useEffect(() => {
    dispatch(fetchStrategies());
  }, [dispatch]);

  // Add Rule
  const handleAddRule = () => {
    if (!newRuleText.trim()) {
      toast.error('Please enter rule description');
      return;
    }
    setRules([...rules, newRuleText.trim()]);
    setNewRuleText('');
    setShowRuleInput(false);
    toast.success('Rule added');
  };

  // Remove Rule
  const handleRemoveRule = (index) => {
    setRules(rules.filter((_, i) => i !== index));
  };

  // Open Edit for Strategy
  const handleEditStrategy = (strat) => {
    setEditingId(strat._id);
    setName(strat.name || '');
    setRiskRewardRatio(strat.riskRewardRatio || '');
    setSegment(strat.segment || 'Stock/F&O');
    setDescription(strat.description || '');
    setRules(strat.rules && strat.rules.length > 0 ? [...strat.rules] : []);
    setNewRuleText('');
    setShowRuleInput(false);

    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Cancel Editing Mode
  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setRiskRewardRatio('');
    setSegment('Stock/F&O');
    setDescription('');
    setRules([]);
    setNewRuleText('');
    setShowRuleInput(false);
  };

  // Submit Handler for Strategy Form
  const handleSubmitStrategy = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Strategy Name is required');
      return;
    }

    const payload = {
      name: name.trim(),
      riskRewardRatio: riskRewardRatio.trim(),
      segment,
      description: description.trim(),
      rules,
    };

    try {
      if (editingId) {
        await dispatch(updateStrategy({ id: editingId, strategyData: payload })).unwrap();
        toast.success('Strategy updated successfully!');
        setEditingId(null);
      } else {
        await dispatch(createStrategy(payload)).unwrap();
        toast.success('Strategy saved successfully!');
      }

      // Clear Form after save
      setName('');
      setRiskRewardRatio('');
      setSegment('Stock/F&O');
      setDescription('');
      setRules([]);
      setNewRuleText('');
      setShowRuleInput(false);
    } catch (err) {
      toast.error(err?.message || 'Failed to save strategy');
    }
  };

  // Delete Strategy
  const handleDelete = async (id, stratName) => {
    if (window.confirm(`Are you sure you want to delete strategy "${stratName}"?`)) {
      try {
        await dispatch(deleteStrategy(id)).unwrap();
        toast.success('Strategy deleted successfully');
        if (editingId === id) {
          handleCancelEdit();
        }
      } catch (err) {
        toast.error(err?.message || 'Failed to delete strategy');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-[#07110D] font-sans antialiased text-slate-900 dark:text-[#F8FAFC] pb-16 pt-2 px-3 sm:px-6">
      <div ref={formRef} className="max-w-3xl mx-auto flex flex-col gap-6">
        
        {/* Sleek Professional Header Bar */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-[#1F3A2E]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-xl bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-2xs hover:bg-slate-100 dark:hover:bg-[#12231C] transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-[#F8FAFC] tracking-tight">
                {editingId ? 'Edit Strategy Playbook' : 'Add Strategy Playbook'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8] font-medium">
                Define execution parameters, risk reward model & entry rules
              </p>
            </div>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-[#12231C] text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-300 transition-colors"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {/* ==================================================== */}
        {/* MAIN ADD STRATEGY FORM (PROFESSIONAL HIGH-DENSITY UI) */}
        {/* ==================================================== */}
        <form onSubmit={handleSubmitStrategy} className="flex flex-col gap-5">
          {/* Card 1: Strategy Name, Risk Reward ratio & Select Segment */}
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-5 sm:p-6 shadow-2xs flex flex-col gap-4">
            {/* Strategy Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-wide">
                Strategy Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. 15M Resistance Breakout, VWAP Rejection..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl text-xs sm:text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            {/* Risk Reward ratio & Select Segment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Risk Reward ratio */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-wide">
                  Risk Reward ratio (R:R)
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-slate-400">
                    <Hash className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. 1:2"
                    value={riskRewardRatio}
                    onChange={(e) => setRiskRewardRatio(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl text-xs sm:text-sm font-semibold font-mono text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>
                <span className="text-[11px] text-slate-400 font-medium px-1">Target Ratio e.g. 1:1.5, 1:2.5</span>
              </div>

              {/* Select Segment */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-wide">
                  Select Target Segment
                </label>
                <div className="relative flex items-center">
                  <select
                    value={segment}
                    onChange={(e) => setSegment(e.target.value)}
                    className="w-full appearance-none px-3.5 py-2.5 bg-slate-50/50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl text-xs sm:text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
                  >
                    {SEGMENTS.map((seg) => (
                      <option key={seg} value={seg}>
                        {seg}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 pointer-events-none stroke-[2]" />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Description */}
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-5 sm:p-6 shadow-2xs flex flex-col gap-4">
            {/* Header */}
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-[#1F3A2E]">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-[#22C55E] flex items-center justify-center shrink-0 border border-emerald-200/60 dark:border-emerald-800/40">
                <AlignLeft className="w-4 h-4 stroke-[2.2]" />
              </div>
              <div className="flex flex-col">
                <h3 className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">Strategy Overview</h3>
                <span className="text-[11px] text-slate-400 font-medium">Core logic, thesis & execution parameters</span>
              </div>
            </div>

            {/* Description Input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-wide">
                Description / Playbook Notes
              </label>
              <div className="relative flex items-start">
                <div className="absolute left-3.5 top-3 text-slate-400">
                  <FileEdit className="w-4 h-4" />
                </div>
                <textarea
                  rows={3}
                  placeholder="Describe entry triggers, timeframes, and market conditions..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 dark:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Trading Rules */}
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-5 sm:p-6 shadow-2xs flex flex-col gap-4">
            {/* Header with + Rule button */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[#1F3A2E]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-[#22C55E] flex items-center justify-center shrink-0 border border-emerald-200/60 dark:border-emerald-800/40">
                  <ListChecks className="w-4 h-4 stroke-[2.2]" />
                </div>
                <div className="flex flex-col">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">Trading Execution Rules</h3>
                  <span className="text-[11px] text-slate-400 font-medium">Mandatory step-by-step checklist</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowRuleInput(true)}
                className="inline-flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-[#22C55E] hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800/60 px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Add Rule</span>
              </button>
            </div>

            {/* Rules Content */}
            {rules.length === 0 ? (
              <div className="py-3 flex flex-col items-start gap-2.5">
                <p className="text-xs text-slate-400 font-medium">
                  No execution rules defined yet. Add custom rules to enforce disciplined trading.
                </p>
                <button
                  type="button"
                  onClick={() => setShowRuleInput(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-[#22C55E] hover:text-emerald-700 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Define First Rule</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {rules.map((rule, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/80 dark:border-[#1F3A2E] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-[#22C55E] font-mono font-bold text-[10px] shrink-0">
                        Rule {idx + 1}
                      </span>
                      <span className="text-xs font-semibold text-slate-800 dark:text-[#F8FAFC] truncate">
                        {rule}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveRule(idx)}
                      className="text-slate-400 hover:text-rose-500 p-1 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Inline Add Rule Input Field */}
            {showRuleInput && (
              <div className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex flex-col gap-2 animate-in fade-in">
                <input
                  type="text"
                  autoFocus
                  placeholder="e.g. Wait for 15M candle close above resistance..."
                  value={newRuleText}
                  onChange={(e) => setNewRuleText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddRule();
                    }
                  }}
                  className="w-full bg-white dark:bg-[#12231C] border border-emerald-300 dark:border-emerald-700 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 dark:text-[#F8FAFC] focus:outline-none"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRuleInput(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200/60"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddRule}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-2xs"
                  >
                    Confirm Rule
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Clean Professional Action Box (In-Flow, NO floating overlap) */}
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Strategy will be saved to your Redux state & backend</span>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-6 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer shrink-0"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>{editingId ? 'Update Strategy' : 'Save Strategy'}</span>
            </button>
          </div>
        </form>

        {/* ==================================================== */}
        {/* SAVED STRATEGIES GALLERY (BELOW FORM) */}
        {/* ==================================================== */}
        {strategies.length > 0 && (
          <div className="mt-6 flex flex-col gap-4 border-t border-slate-200/80 dark:border-[#1F3A2E] pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-[#F8FAFC]">
                Saved Playbooks ({strategies.length})
              </h2>
              <span className="text-xs text-slate-400 font-medium">
                Tap edit to populate form
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {strategies.map((strat) => (
                <div
                  key={strat._id}
                  className={`bg-white dark:bg-[#0D1B15] border rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between gap-3.5 transition-all ${
                    editingId === strat._id
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'border-slate-200/80 dark:border-[#1F3A2E]'
                  }`}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-[#F8FAFC] leading-snug break-words">
                        {strat.name}
                      </h3>
                      {strat.riskRewardRatio && (
                        <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-[#22C55E] border border-emerald-200/80 dark:border-emerald-800/50 shrink-0">
                          R:R {strat.riskRewardRatio}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border border-purple-200/50 dark:border-purple-800/40 shrink-0">
                        {strat.segment || 'Stocks'}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wide shrink-0 ${
                          strat.source === 'ADMIN'
                            ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                        }`}
                      >
                        {strat.source === 'ADMIN' ? 'Admin Predefined' : 'My Strategy'}
                      </span>
                      <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-semibold shrink-0">
                        {((strat.conditions && strat.conditions.length > 0) || (strat.rules && strat.rules.length > 0)) ? (
                          <>
                            {strat.conditions?.length > 0 ? `${strat.conditions.length} Cond` : ''}
                            {strat.conditions?.length > 0 && strat.rules?.length > 0 ? ' • ' : ''}
                            {strat.rules?.length > 0 ? `${strat.rules.length} Rules` : ''}
                          </>
                        ) : (
                          '0 Cond • 0 Rules'
                        )}
                      </span>
                    </div>

                    {strat.description && (
                      <p className="text-xs text-slate-600 dark:text-[#94A3B8] line-clamp-2 mt-0.5 font-medium leading-relaxed">
                        {strat.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-[#1F3A2E]">
                    {strat.source === 'ADMIN' ? (
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-1 rounded-xl">
                        Shared Default Strategy (Read Only)
                      </span>
                    ) : (
                      <div className="flex items-center gap-2 ml-auto">
                        <button
                          onClick={() => handleEditStrategy(strat)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-emerald-600 bg-slate-100 dark:bg-[#12231C] px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-[#1F3A2E] hover:border-emerald-300 transition-all cursor-pointer shadow-2xs"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(strat._id, strat.name)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 border border-rose-200/80 dark:border-rose-800/60 px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-2xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StrategyBuilderPage;
