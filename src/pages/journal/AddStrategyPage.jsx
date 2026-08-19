import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createStrategy, updateStrategy } from '../../redux/slices/strategySlice';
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
  CheckCircle,
  Check,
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

const AddStrategyPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const { strategies } = useSelector((state) => state.strategy);
  const existingStrat = isEditing ? strategies.find((s) => s._id === id) : null;

  // Form States
  const [name, setName] = useState(existingStrat?.name || '');
  const [riskRewardRatio, setRiskRewardRatio] = useState(existingStrat?.riskRewardRatio || '');
  const [segment, setSegment] = useState(existingStrat?.segment || 'Stock/F&O');
  const [description, setDescription] = useState(existingStrat?.description || '');
  const [rules, setRules] = useState(existingStrat?.rules && existingStrat.rules.length > 0 ? [...existingStrat.rules] : []);
  
  // Rule Input modal / inline toggle
  const [showRuleInput, setShowRuleInput] = useState(false);
  const [newRuleText, setNewRuleText] = useState('');

  const handleAddRule = () => {
    if (!newRuleText.trim()) {
      toast.error('Please enter rule text');
      return;
    }
    setRules([...rules, newRuleText.trim()]);
    setNewRuleText('');
    setShowRuleInput(false);
    toast.success('Rule added');
  };

  const handleRemoveRule = (index) => {
    setRules(rules.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Strategy name is required');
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
      if (isEditing) {
        await dispatch(updateStrategy({ id, strategyData: payload })).unwrap();
        toast.success('Strategy updated successfully!');
      } else {
        await dispatch(createStrategy(payload)).unwrap();
        toast.success('Strategy saved successfully!');
      }
      navigate('/journal/strategies');
    } catch (err) {
      toast.error(err?.message || 'Failed to save strategy');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/80 dark:bg-[#07110D] font-sans antialiased text-slate-900 dark:text-[#F8FAFC] pb-32 pt-4 px-3 sm:px-6">
      <div className="max-w-2xl mx-auto flex flex-col gap-4 sm:gap-6">
        
        {/* Top Header matching screenshot */}
        <div className="flex items-center gap-3 py-2">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-2xl bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] flex items-center justify-center text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-[#12231C] transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-[#F8FAFC] tracking-tight">
            {isEditing ? 'Edit Strategy' : 'Add Strategy'}
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:gap-5">
          {/* Card 1: Strategy Name, Risk Reward & Segment */}
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-3xl p-5 sm:p-6 shadow-2xs flex flex-col gap-4">
            {/* Strategy Name */}
            <div className="flex flex-col gap-2">
              <label className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                Strategy Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Enter strategy name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#12231C] border border-emerald-200/90 dark:border-emerald-900/60 rounded-2xl text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            {/* Risk Reward ratio & Select Segment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Risk Reward ratio */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                  Risk Reward ratio
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-slate-400 font-extrabold text-base">
                    <Hash className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="Ex. 1:1"
                    value={riskRewardRatio}
                    onChange={(e) => setRiskRewardRatio(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white dark:bg-[#12231C] border border-emerald-200/90 dark:border-emerald-900/60 rounded-2xl text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>
                <span className="text-[11px] text-slate-400 font-medium px-1">Ex. 1.1, 1.4</span>
              </div>

              {/* Select Segment */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                  Select Segment
                </label>
                <div className="relative flex items-center">
                  <select
                    value={segment}
                    onChange={(e) => setSegment(e.target.value)}
                    className="w-full appearance-none px-4 py-3 bg-white dark:bg-[#12231C] border border-emerald-200/90 dark:border-emerald-900/60 rounded-2xl text-sm font-bold text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
                  >
                    {SEGMENTS.map((seg) => (
                      <option key={seg} value={seg}>
                        {seg}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-5 h-5 text-emerald-600 dark:text-emerald-400 absolute right-3.5 pointer-events-none stroke-[2.5]" />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Description */}
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-3xl p-5 sm:p-6 shadow-2xs flex flex-col gap-4">
            {/* Header */}
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-[#1F3A2E]">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100/70 dark:bg-emerald-950/60 text-emerald-600 dark:text-[#22C55E] flex items-center justify-center shrink-0">
                <AlignLeft className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div className="flex flex-col">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-[#F8FAFC]">Description</h3>
                <span className="text-xs text-slate-400 font-medium">Context, thesis & execution notes</span>
              </div>
            </div>

            {/* Description Input */}
            <div className="flex flex-col gap-2">
              <label className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#F8FAFC]">
                Description
              </label>
              <div className="relative flex items-start">
                <div className="absolute left-3.5 top-3.5 text-slate-400">
                  <FileEdit className="w-5 h-5" />
                </div>
                <textarea
                  rows={4}
                  placeholder="Enter strategy description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#12231C] border border-emerald-200/90 dark:border-emerald-900/60 rounded-2xl text-sm font-medium text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Trading Rules */}
          <div className="bg-white dark:bg-[#0D1B15] border border-slate-200/80 dark:border-[#1F3A2E] rounded-3xl p-5 sm:p-6 shadow-2xs flex flex-col gap-4">
            {/* Header with + Rule button */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[#1F3A2E]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100/70 dark:bg-emerald-950/60 text-emerald-600 dark:text-[#22C55E] flex items-center justify-center shrink-0">
                  <ListChecks className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div className="flex flex-col">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-[#F8FAFC]">Trading Rules</h3>
                  <span className="text-xs text-slate-400 font-medium">Step-by-step execution checklist</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowRuleInput(true)}
                className="inline-flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-[#22C55E] hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200/90 dark:border-emerald-800/60 px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>Rule</span>
              </button>
            </div>

            {/* Rules Content */}
            {rules.length === 0 ? (
              <div className="py-4 flex flex-col items-start gap-3">
                <p className="text-xs sm:text-sm text-slate-400 font-medium">
                  No rules yet — tap Add Rule to define your playbook steps.
                </p>
                <button
                  type="button"
                  onClick={() => setShowRuleInput(true)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-[#22C55E] hover:text-emerald-700 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Add Rule</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {rules.map((rule, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50/70 dark:bg-[#12231C]/60 border border-slate-200/80 dark:border-[#1F3A2E] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-[#22C55E] font-mono font-extrabold text-xs shrink-0">
                        Rule {idx + 1}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-[#F8FAFC]">
                        {rule}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveRule(idx)}
                      className="text-slate-400 hover:text-rose-500 p-1 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => setShowRuleInput(true)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-[#22C55E] hover:text-emerald-700 transition-colors cursor-pointer mt-1"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Add Rule</span>
                </button>
              </div>
            )}

            {/* Inline Add Rule Input Field */}
            {showRuleInput && (
              <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex flex-col gap-2.5 animate-in fade-in">
                <input
                  type="text"
                  autoFocus
                  placeholder="Enter rule description (e.g. Wait for 15M candle close...)"
                  value={newRuleText}
                  onChange={(e) => setNewRuleText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddRule();
                    }
                  }}
                  className="w-full bg-white dark:bg-[#12231C] border border-emerald-300 dark:border-emerald-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] focus:outline-none"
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
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-2xs"
                  >
                    Add Rule
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Bottom Save Strategy Footer matching screenshot */}
          <div className="fixed bottom-0 left-0 right-0 p-3 sm:p-4 bg-white/95 dark:bg-[#07110D]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-[#1F3A2E] z-30 flex flex-col items-center gap-2">
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              <span>Your playbook is saved locally and ready to link with trades</span>
            </div>

            <button
              type="submit"
              className="w-full max-w-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base font-extrabold py-3.5 rounded-2xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>Save Strategy</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStrategyPage;
