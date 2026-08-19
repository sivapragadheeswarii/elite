import React, { useState, useEffect, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Calendar,
  Clock,
  Tag,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Save,
  Smile,
  Meh,
  Frown,
  Flame,
  Zap,
  HelpCircle,
  Percent,
  ShieldAlert,
  Layers,
  Sparkles,
  X,
  Building2,
  Search,
  ChevronDown,
  Wallet,
  Check,
  Target,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { formatCurrency, formatDateForInput } from '../../utils/formatters';
import { fetchAccounts } from '../../redux/slices/accountSlice';
import { fetchStrategies } from '../../redux/slices/strategySlice';
import CreateAccountModal from '../account/CreateAccountModal';

const MOOD_OPTIONS = [
  { id: 'confident', label: 'Confident', emoji: '🎯', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500' },
  { id: 'patient', label: 'Patient', emoji: '🧘', bg: 'bg-teal-50 text-teal-700 border-teal-200 ring-teal-500' },
  { id: 'happy', label: 'Happy', emoji: '😊', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500' },
  { id: 'neutral', label: 'Neutral', emoji: '😐', bg: 'bg-slate-50 text-slate-700 border-slate-200 ring-slate-400' },
  { id: 'fomo', label: 'FOMO', emoji: '😱', bg: 'bg-yellow-50 text-yellow-800 border-yellow-200 ring-yellow-500' },
  { id: 'greedy', label: 'Greedy', emoji: '🤑', bg: 'bg-green-50 text-green-800 border-green-200 ring-green-500' },
  { id: 'revenge', label: 'Revenge Trade', emoji: '🥊', bg: 'bg-rose-100 text-rose-800 border-rose-300 ring-rose-600' },
  { id: 'hesitant', label: 'Hesitant', emoji: '🫣', bg: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500' },
  { id: 'anxious', label: 'Anxious', emoji: '😰', bg: 'bg-sky-50 text-sky-700 border-sky-200 ring-sky-500' },
  { id: 'frustrated', label: 'Frustrated', emoji: '😤', bg: 'bg-orange-50 text-orange-700 border-orange-200 ring-orange-500' },
  { id: 'angry', label: 'Angry', emoji: '😡', bg: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500' },
  { id: 'stressed', label: 'Stressed', emoji: '😫', bg: 'bg-purple-50 text-purple-700 border-purple-200 ring-purple-500' },
  { id: 'overconfident', label: 'Overconfident', emoji: '🤪', bg: 'bg-pink-50 text-pink-700 border-pink-200 ring-pink-500' },
  { id: 'sad', label: 'Sad', emoji: '😔', bg: 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-indigo-500' },
];

const INITIAL_ENTRY_CONDITIONS = [];
const INITIAL_EXIT_CONDITIONS = [];

const LEGACY_ENTRY_DEFAULTS = [
  'Breakout',
  'Pullback / Retest',
  'Support / Resistance Bounce',
  'Trend Following',
  'Moving Average Crossover',
  'Reversal Pattern (Double Top/Bottom, H&S)',
  'Liquidity Grab / Sweep',
  'Fair Value Gap (FVG) / Imbalance',
  'Order Block (OB) Retest',
  'VWAP / Volume Profile Touch',
  'RSI Divergence',
  'Fibonacci Retracement (50% - 61.8%)',
  'Chart Pattern (Flag, Wedge, Triangle)',
  'News / Catalyst Momentum',
  'Scalp Momentum',
  'Fibonacci retracement entry',
  'News-based Entry',
  'liquidity grab entry',
  'Breakout of support/resistance',
  'Trendline pullback entry',
  'Trendline breakout Entry',
];

const LEGACY_EXIT_DEFAULTS = [
  'Target Reached (TP)',
  'Stop Loss Hit (SL)',
  'Trailing Stop',
  'Time-based Exit',
  'Manual Early Exit',
  'Breakeven Exit',
  'Opposite Signal / Reversal',
  'Key Resistance / Support Reached',
];

const ENTRY_CONDITIONS_STORAGE_KEY = 'trade_journal_entry_conditions';
const EXIT_CONDITIONS_STORAGE_KEY = 'trade_journal_exit_conditions';

const loadSavedEntryConditions = () => {
  try {
    const saved = localStorage.getItem(ENTRY_CONDITIONS_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter((c) => !LEGACY_ENTRY_DEFAULTS.includes(c)) : [];
  } catch (err) {
    return [];
  }
};

const loadSavedExitConditions = () => {
  try {
    const saved = localStorage.getItem(EXIT_CONDITIONS_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter((c) => !LEGACY_EXIT_DEFAULTS.includes(c)) : [];
  } catch (err) {
    return [];
  }
};

const SAVED_SYMBOLS_KEY = 'trade_journal_saved_symbols';
const DEFAULT_SAVED_SYMBOLS = ['NIFTY', 'BANKNIFTY', 'RELIANCE', 'TATASTEEL', 'AAPL', 'TSLA', 'BTCUSDT', 'ETHUSDT'];

const loadSavedSymbols = () => {
  try {
    const saved = localStorage.getItem(SAVED_SYMBOLS_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_SAVED_SYMBOLS;
  } catch (err) {
    return DEFAULT_SAVED_SYMBOLS;
  }
};

const AddTradeForm = ({ onSubmit, loading = false, initialValues = null, isEdit = false }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { accounts } = useSelector((state) => state.account);
  const { strategies = [] } = useSelector((state) => state.strategy || {});

  const [selectedStrategyId, setSelectedStrategyId] = useState('');
  const [checkedStrategyRules, setCheckedStrategyRules] = useState({});
  const [checkedStrategyConditions, setCheckedStrategyConditions] = useState({});
  const [isRulesDone, setIsRulesDone] = useState(false);

  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [modalInitialStep, setModalInitialStep] = useState('accounts');
  const [accountSearchQuery, setAccountSearchQuery] = useState('');
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const accountDropdownRef = useRef(null);

  // Saved symbols state & dropdown ref
  const [savedSymbols, setSavedSymbols] = useState(loadSavedSymbols);
  const [isSymbolDropdownOpen, setIsSymbolDropdownOpen] = useState(false);
  const symbolDropdownRef = useRef(null);

  // Custom dropdown states for Execution & Strategy section
  const [isEntryConditionOpen, setIsEntryConditionOpen] = useState(false);
  const entryConditionRef = useRef(null);

  const [isSessionOpen, setIsSessionOpen] = useState(false);
  const sessionRef = useRef(null);

  const [isStrategyTypeOpen, setIsStrategyTypeOpen] = useState(false);
  const strategyTypeRef = useRef(null);

  const [isAnalysisTfOpen, setIsAnalysisTfOpen] = useState(false);
  const analysisTfRef = useRef(null);

  const [isEntryTfOpen, setIsEntryTfOpen] = useState(false);
  const entryTfRef = useRef(null);

  const [isExitConditionOpen, setIsExitConditionOpen] = useState(false);
  const exitConditionRef = useRef(null);

  useEffect(() => {
    dispatch(fetchAccounts());
    dispatch(fetchStrategies());
  }, [dispatch]);

  // Form setup with React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      accountId: accounts && accounts.length > 0 ? accounts[0]._id : '',
      segment: 'Stocks',
      marketType: 'Equity',
      market: 'Stock',
      symbol: '',
      tradeType: 'Buy',
      entryDate: formatDateForInput(new Date()),
      entryCondition: '',
      tradingSession: 'Morning',
      strategyTradeType: 'Equity / Stock',
      analysisTimeframe: '1h',
      entryTimeframe: '5m',
      entryQuantity: '',
      entryPrice: '',
      stopLoss: '',
      exitQuantity: '',
      exitPrice: '',
      exitDate: formatDateForInput(new Date()),
      exitTime: '',
      exitCondition: '',
      pnlOverride: '',
      brokerageType: 'percentage', // 'fixed' | 'percentage'
      brokerageValue: '0.05',
      tradeRemark: '',
    },
  });

  const selectedAccountId = useWatch({ control, name: 'accountId' });
  const selectedAccountObj = accounts.find((a) => a._id === selectedAccountId) || accounts[0];

  // Set default account ID once accounts loaded
  useEffect(() => {
    if (!selectedAccountId && accounts.length > 0) {
      setValue('accountId', accounts[0]._id);
    }
  }, [accounts, selectedAccountId, setValue]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (accountDropdownRef.current && !accountDropdownRef.current.contains(event.target)) {
        setIsAccountDropdownOpen(false);
      }
      if (symbolDropdownRef.current && !symbolDropdownRef.current.contains(event.target)) {
        setIsSymbolDropdownOpen(false);
      }
      if (entryConditionRef.current && !entryConditionRef.current.contains(event.target)) {
        setIsEntryConditionOpen(false);
      }
      if (sessionRef.current && !sessionRef.current.contains(event.target)) {
        setIsSessionOpen(false);
      }
      if (strategyTypeRef.current && !strategyTypeRef.current.contains(event.target)) {
        setIsStrategyTypeOpen(false);
      }
      if (analysisTfRef.current && !analysisTfRef.current.contains(event.target)) {
        setIsAnalysisTfOpen(false);
      }
      if (entryTfRef.current && !entryTfRef.current.contains(event.target)) {
        setIsEntryTfOpen(false);
      }
      if (exitConditionRef.current && !exitConditionRef.current.contains(event.target)) {
        setIsExitConditionOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const symbolInputValue = useWatch({ control, name: 'symbol' }) || '';

  const handleAddSymbol = (newSym) => {
    if (!newSym || !newSym.trim()) return;
    const cleanSym = newSym.trim().toUpperCase();
    if (!savedSymbols.includes(cleanSym)) {
      const updated = [cleanSym, ...savedSymbols];
      setSavedSymbols(updated);
      try {
        localStorage.setItem(SAVED_SYMBOLS_KEY, JSON.stringify(updated));
      } catch (e) {}
      toast.success(`Symbol "${cleanSym}" added!`);
    }
    setValue('symbol', cleanSym);
    setIsSymbolDropdownOpen(false);
  };

  const handleDeleteSymbol = (symToDelete) => {
    const updated = savedSymbols.filter((s) => s !== symToDelete);
    setSavedSymbols(updated);
    try {
      localStorage.setItem(SAVED_SYMBOLS_KEY, JSON.stringify(updated));
    } catch (e) {}
    toast.success(`Symbol "${symToDelete}" removed`);
  };

  const filteredSymbols = savedSymbols.filter((sym) =>
    sym.toLowerCase().includes(symbolInputValue.toLowerCase())
  );

  // Watch form fields for live risk & PnL calculations
  const tradeType = useWatch({ control, name: 'tradeType' });
  const entryQty = useWatch({ control, name: 'entryQuantity' });
  const entryPrice = useWatch({ control, name: 'entryPrice' });
  const stopLoss = useWatch({ control, name: 'stopLoss' });
  const exitQty = useWatch({ control, name: 'exitQuantity' });
  const exitPrice = useWatch({ control, name: 'exitPrice' });
  const pnlOverride = useWatch({ control, name: 'pnlOverride' });
  const brokerageType = useWatch({ control, name: 'brokerageType' });
  const brokerageValue = useWatch({ control, name: 'brokerageValue' });

  // Watched fields for custom dropdowns
  const selectedEntryCondition = useWatch({ control, name: 'entryCondition' });
  const selectedSession = useWatch({ control, name: 'tradingSession' });
  const selectedStrategyType = useWatch({ control, name: 'strategyTradeType' });
  const selectedAnalysisTf = useWatch({ control, name: 'analysisTimeframe' });
  const selectedEntryTf = useWatch({ control, name: 'entryTimeframe' });
  const selectedExitCondition = useWatch({ control, name: 'exitCondition' });

  // Derive selected strategy object by ID or matching name from Strategy Builder
  const selectedStrategyObj = (strategies || []).find(
    (s) => s._id === selectedStrategyId || (s.name && s.name.toLowerCase() === (selectedEntryCondition || '').trim().toLowerCase())
  );

  // Custom condition states with LocalStorage persistence
  const [entryConditions, setEntryConditions] = useState(loadSavedEntryConditions);
  const [exitConditions, setExitConditions] = useState(loadSavedExitConditions);
  const [newEntryInput, setNewEntryInput] = useState('');
  const [newExitInput, setNewExitInput] = useState('');
  const [showAddEntryModal, setShowAddEntryModal] = useState(false);
  const [showAddExitModal, setShowAddExitModal] = useState(false);

  // Manual PnL Override Toggle
  const [isManualPnL, setIsManualPnL] = useState(false);

  // Mood selection state
  const [selectedMood, setSelectedMood] = useState('happy');

  // Image Upload state (up to 3 images)
  const [screenshots, setScreenshots] = useState([]);

  // Populate values if edit mode
  useEffect(() => {
    if (initialValues) {
      reset({
        market: initialValues.market || 'Stock',
        symbol: initialValues.symbol || '',
        tradeType: initialValues.tradeType || 'Buy',
        entryCondition: initialValues.entryCondition || 'Breakout',
        tradingSession: initialValues.tradingSession || 'Regular',
        analysisTimeframe: initialValues.analysisTimeframe || '1h',
        entryTimeframe: initialValues.entryTimeframe || '5m',
        entryQuantity: initialValues.quantity || initialValues.entryQuantity || '',
        entryPrice: initialValues.entryPrice || '',
        stopLoss: initialValues.stopLoss || '',
        exitQuantity: initialValues.quantity || initialValues.exitQuantity || '',
        exitPrice: initialValues.exitPrice || '',
        exitDate: formatDateForInput(initialValues.tradeDate || new Date()),
        exitTime: initialValues.exitTime || '',
        exitCondition: initialValues.exitCondition || 'Target Reached (TP)',
        brokerageType: initialValues.brokerageType || 'percentage',
        brokerageValue: initialValues.brokerageValue || '0.05',
        tradeRemark: initialValues.notes || initialValues.tradeRemark || '',
      });
      if (initialValues.mood) setSelectedMood(initialValues.mood);
      if (initialValues.pnlOverride) {
        setIsManualPnL(true);
        setValue('pnlOverride', initialValues.pnlOverride);
      }
    }
  }, [initialValues, reset, setValue]);

  // Calculations according to exact user formula
  const entryQ = Number(entryQty) || 0;
  const entryP = Number(entryPrice) || 0;
  const exitQ = Number(exitQty) || entryQ;
  const exitP = Number(exitPrice) || 0;
  const slP = Number(stopLoss) || 0;

  // 1. Entry Value & Exit Value
  const entryValue = entryP * entryQ;
  const exitValue = exitP * exitQ;

  // 2. Gross Profit (Buy: (Exit Price - Entry Price) * Exit Qty | Sell: (Entry Price - Exit Price) * Exit Qty)
  let autoGrossProfit = 0;
  if (entryP > 0 && exitP > 0 && exitQ > 0) {
    if (tradeType === 'Buy') {
      autoGrossProfit = (exitP - entryP) * exitQ;
    } else {
      autoGrossProfit = (entryP - exitP) * exitQ;
    }
  }

  const grossProfit = isManualPnL ? Number(pnlOverride) || 0 : autoGrossProfit;

  // 3. Risk Calculation = |Entry Price - Stop Loss| × Quantity
  let riskPerTrade = 0;
  if (entryP > 0 && slP > 0 && entryQ > 0) {
    riskPerTrade = Math.abs(entryP - slP) * entryQ;
  }

  // 4. Brokerage (Fixed: User Input | Percentage: Gross Profit × Percentage / 100)
  let calculatedBrokerage = 0;
  const bVal = Number(brokerageValue) || 0;
  if (brokerageType === 'fixed') {
    calculatedBrokerage = bVal;
  } else {
    calculatedBrokerage = (grossProfit * bVal) / 100;
  }

  // 5. Net Profit = Gross Profit - Brokerage
  const netProfit = grossProfit - calculatedBrokerage;
  const grossPnL = grossProfit;
  const netPnL = netProfit;

  // Handle Add New Entry Condition
  const handleAddNewEntryCondition = () => {
    if (!newEntryInput.trim()) return;
    const cond = newEntryInput.trim();
    if (!entryConditions.includes(cond)) {
      const updated = [cond, ...entryConditions];
      setEntryConditions(updated);
      try {
        localStorage.setItem(ENTRY_CONDITIONS_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
    }
    setValue('entryCondition', cond);
    setNewEntryInput('');
    setShowAddEntryModal(false);
    toast.success(`Entry condition "${cond}" added!`);
  };

  // Handle Add New Exit Condition
  const handleAddNewExitCondition = () => {
    if (!newExitInput.trim()) return;
    const cond = newExitInput.trim();
    if (!exitConditions.includes(cond)) {
      const updated = [cond, ...exitConditions];
      setExitConditions(updated);
      try {
        localStorage.setItem(EXIT_CONDITIONS_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
    }
    setValue('exitCondition', cond);
    setNewExitInput('');
    setShowAddExitModal(false);
    toast.success(`Exit condition "${cond}" added!`);
  };

  // Handle Delete Entry Condition
  const handleDeleteEntryCondition = (condToDelete) => {
    const updated = entryConditions.filter((c) => c !== condToDelete);
    setEntryConditions(updated);
    try {
      localStorage.setItem(ENTRY_CONDITIONS_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}
    if (selectedEntryCondition === condToDelete) {
      setValue('entryCondition', '');
    }
    toast.success(`Entry condition "${condToDelete}" removed`);
  };

  // Handle Delete Exit Condition
  const handleDeleteExitCondition = (condToDelete) => {
    const updated = exitConditions.filter((c) => c !== condToDelete);
    setExitConditions(updated);
    try {
      localStorage.setItem(EXIT_CONDITIONS_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}
    if (selectedExitCondition === condToDelete) {
      setValue('exitCondition', '');
    }
    toast.success(`Exit condition "${condToDelete}" removed`);
  };

  // Handle Screenshot Upload (Up to 3 images)
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (screenshots.length + files.length > 3) {
      toast.error('You can upload a maximum of 3 chart screenshots.');
      return;
    }

    const newScreenshots = files.map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      url: URL.createObjectURL(file),
      name: file.name,
      size: (file.size / 1024).toFixed(1) + ' KB',
    }));

    setScreenshots([...screenshots, ...newScreenshots]);
    toast.success(`${files.length} screenshot(s) attached`);
  };

  const handleRemoveScreenshot = (id) => {
    setScreenshots(screenshots.filter((s) => s.id !== id));
    toast.success('Screenshot removed');
  };

  // Submit Handler
  const handleFormSubmit = (data) => {
    // Strategy Rule Verification Validation
    if (selectedStrategyObj && selectedStrategyObj.rules && selectedStrategyObj.rules.length > 0) {
      const totalRules = selectedStrategyObj.rules.length;
      const satisfiedCount = Object.keys(checkedStrategyRules).filter((k) => checkedStrategyRules[k]).length;
      if (satisfiedCount < totalRules) {
        toast.error(
          `Strategy Verification Required: You must satisfy all ${totalRules} rules of strategy "${selectedStrategyObj.name}" before logging this trade!`,
          { duration: 5000 }
        );
        return;
      }
    }

    const payload = {
      ...data,
      account: data.accountId || selectedAccountId,
      accountName: selectedAccountObj?.accountName || selectedAccountObj?.brokerName || 'Zerodha',
      tradeDate: data.entryDate || data.tradeDate || new Date(),
      tradeType,
      quantity: entryQ,
      entryPrice: entryP,
      exitPrice: exitP,
      stopLoss: slP,
      pnl: netPnL,
      grossPnL,
      brokerageAmount: calculatedBrokerage,
      mood: selectedMood,
      strategyId: selectedStrategyObj?._id || null,
      strategyName: selectedStrategyObj?.name || data.entryCondition || '',
      rulesSatisfied: selectedStrategyObj?.rules ? Object.keys(checkedStrategyRules).filter((k) => checkedStrategyRules[k]).length : 0,
    };

    onSubmit(payload);
  };

  const filteredAccounts = accounts.filter(
    (acc) =>
      acc.accountName.toLowerCase().includes(accountSearchQuery.toLowerCase()) ||
      acc.brokerName.toLowerCase().includes(accountSearchQuery.toLowerCase())
  );

  return (
    <>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-4 sm:gap-6 pb-24 sm:pb-28">
        {/* ---------------------------------------------------- */}
        {/* 0. ACCOUNT & MARKET                                  */}
        {/* ---------------------------------------------------- */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-2xs hover:shadow-xs transition-all flex flex-col gap-3.5 sm:gap-5"
        >
          {/* Card Header matching Screenshot 1 */}
          <div className="flex items-center gap-2.5 sm:gap-3 pb-2.5 sm:pb-3 border-b border-slate-100">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-100/60 border border-emerald-200/80 flex items-center justify-center text-emerald-600 shrink-0">
              <Wallet className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-sm sm:text-lg font-extrabold text-slate-900 tracking-tight">
                Account & Market
              </h2>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Portfolio context for this trade</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-5">
            {/* Account Selector Section matching Screenshot 1 */}
            <div className="col-span-2 md:col-span-1 flex flex-col gap-1.5 sm:gap-2">
              <label className="text-xs sm:text-sm font-bold text-slate-800">
                Select Account <span className="text-rose-500">*</span>
              </label>

              {/* Display Box for Selected / No Account */}
              <div
                onClick={() => {
                  setModalInitialStep('accounts');
                  setIsAccountModalOpen(true);
                }}
                className="w-full cursor-pointer group"
              >
                {selectedAccountObj ? (
                  <div className="w-full bg-emerald-50/40 border border-emerald-200/90 rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 flex items-center justify-between shadow-2xs group-hover:border-emerald-400 group-hover:bg-emerald-50/70 transition-all">
                    <div className="flex items-center gap-2.5 sm:gap-3 truncate">
                      <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-emerald-500 text-white shrink-0">
                        <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                      <div className="flex flex-col truncate">
                        <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                          {selectedAccountObj.accountName}
                        </span>
                        <span className="text-[10px] sm:text-xs text-slate-500 font-medium">
                          {selectedAccountObj.remark && selectedAccountObj.remark.trim() !== '' ? selectedAccountObj.remark : 'Live Trading Account'}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] sm:text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl shrink-0">
                      Change
                    </span>
                  </div>
                ) : (
                  <div className="w-full bg-white border border-emerald-200/90 rounded-xl sm:rounded-2xl py-3 sm:py-4 px-3 sm:px-4 text-center shadow-2xs group-hover:border-emerald-400 transition-all">
                    <span className="text-slate-800 font-bold text-xs sm:text-sm">No account found</span>
                  </div>
                )}
              </div>

              {/* + Create / add account button below box matching Screenshot 1 */}
              <button
                type="button"
                onClick={() => {
                  setModalInitialStep(accounts && accounts.length > 0 ? 'accounts' : 'create');
                  setIsAccountModalOpen(true);
                }}
                className="text-[11px] sm:text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer self-start transition-colors mt-0.5"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Create / add account</span>
              </button>
            </div>

            {/* Select Segment */}
            <div className="col-span-1 flex flex-col gap-1.5 sm:gap-2">
              <label className="text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider">
                Select Segment <span className="text-rose-500">*</span>
              </label>
              <select
                {...register('segment', { required: 'Segment is required' })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-3.5 sm:py-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer"
              >
                <option value="Stocks">Stocks</option>
                <option value="F&O">F&O (Futures & Options)</option>
                <option value="Commodity">Commodity</option>
                <option value="Forex">Forex</option>
                <option value="Crypto">Crypto</option>
              </select>
            </div>

            {/* Market Type */}
            <div className="col-span-1 flex flex-col gap-1.5 sm:gap-2">
              <label className="text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider">
                Market Type <span className="text-rose-500">*</span>
              </label>
              <select
                {...register('marketType', { required: 'Market type is required' })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-3.5 sm:py-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer"
              >
                <option value="Equity">Equity</option>
                <option value="F&O">F&O</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* ---------------------------------------------------- */}
        {/* TRADE BASICS (Matching Screenshot)                   */}
        {/* ---------------------------------------------------- */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-2xs hover:shadow-xs transition-all flex flex-col gap-3.5 sm:gap-5"
        >
          {/* Card Header matching User Screenshot */}
          <div className="flex items-center gap-2.5 sm:gap-3 pb-2.5 sm:pb-3 border-b border-slate-100">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-100/70 border border-emerald-200/80 flex items-center justify-center text-emerald-600 shrink-0">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
                Trade Basics
              </h2>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium">
                Symbol, direction & entry date
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
            {/* Entry Date * */}
            <div className="col-span-1 flex flex-col gap-1 sm:gap-1.5">
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Entry Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 z-10 text-slate-400 pointer-events-none">
                  <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <input
                  type="date"
                  {...register('entryDate', { required: 'Entry date is required' })}
                  className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 pl-9 sm:pl-11 pr-3 sm:pr-4 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer shadow-2xs"
                />
              </div>
              {errors.entryDate && (
                <span className="text-[10px] font-medium text-rose-500">{errors.entryDate.message}</span>
              )}
            </div>

            {/* Symbol * */}
            <div className="col-span-1 flex flex-col gap-1 sm:gap-1.5 relative" ref={symbolDropdownRef}>
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Symbol <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 z-10 text-slate-400 pointer-events-none">
                  <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <input
                  type="text"
                  placeholder="Type symbol..."
                  {...register('symbol', { required: 'Symbol is required' })}
                  onFocus={() => setIsSymbolDropdownOpen(true)}
                  onChange={(e) => {
                    setValue('symbol', e.target.value);
                    setIsSymbolDropdownOpen(true);
                  }}
                  autoComplete="off"
                  className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 pl-9 sm:pl-11 pr-3 sm:pr-4 text-xs font-semibold text-slate-800 uppercase placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-2xs"
                />
              </div>
              {errors.symbol && (
                <span className="text-[10px] font-medium text-rose-500">{errors.symbol.message}</span>
              )}

              {/* Interactive Symbol Dropdown matching Screenshot */}
              {isSymbolDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl shadow-xl z-30 overflow-hidden flex flex-col divide-y divide-slate-100/80 max-h-60 overflow-y-auto">
                  {/* Matching saved symbols list */}
                  {filteredSymbols.length > 0 && (
                    <div className="flex flex-col divide-y divide-slate-100">
                      {filteredSymbols.map((sym) => (
                        <div
                          key={sym}
                          onClick={() => {
                            setValue('symbol', sym);
                            setIsSymbolDropdownOpen(false);
                          }}
                          className="px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between hover:bg-slate-50 cursor-pointer transition-colors group"
                        >
                          <div className="flex items-center gap-2.5 sm:gap-3">
                            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                            <span className="text-xs font-extrabold text-slate-900 tracking-wide">
                              {sym}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSymbol(sym);
                            }}
                            className="p-1 rounded-md text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-all cursor-pointer"
                            title="Delete symbol"
                          >
                            <Trash2 className="w-3.5 h-3.5 stroke-[2]" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add option for typed input */}
                  {symbolInputValue.trim() !== '' &&
                    !savedSymbols.some((s) => s.toLowerCase() === symbolInputValue.trim().toLowerCase()) && (
                      <div
                        onClick={() => handleAddSymbol(symbolInputValue)}
                        className="px-3 sm:px-4 py-2.5 bg-emerald-50/70 hover:bg-emerald-100/70 border-t border-emerald-100 flex items-center gap-2 font-bold text-xs text-emerald-700 cursor-pointer transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
                        <span>Add "{symbolInputValue.trim().toLowerCase()}"</span>
                      </div>
                    )}
                </div>
              )}
            </div>

            {/* Direction * */}
            <div className="col-span-2 flex flex-col gap-1 sm:gap-1.5">
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Direction <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100/80 border border-slate-200/60 rounded-xl sm:rounded-2xl">
                <button
                  type="button"
                  onClick={() => setValue('tradeType', 'Buy')}
                  className={`py-2.5 sm:py-3.5 px-3 sm:px-4 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center ${
                    tradeType === 'Buy'
                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25 ring-2 ring-emerald-500/20'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                >
                  Long
                </button>
                <button
                  type="button"
                  onClick={() => setValue('tradeType', 'Sell')}
                  className={`py-2.5 sm:py-3.5 px-3 sm:px-4 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center ${
                    tradeType === 'Sell'
                      ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25 ring-2 ring-rose-500/20'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                >
                  Short
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ---------------------------------------------------- */}
        {/* 1. EXECUTION & STRATEGY                              */}
        {/* ---------------------------------------------------- */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-2xs hover:shadow-xs transition-all flex flex-col gap-3.5 sm:gap-5"
      >
        {/* Card Header matching User Screenshot */}
        <div className="flex items-center gap-2.5 sm:gap-3 pb-2.5 sm:pb-3 border-b border-slate-100">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-100/70 border border-emerald-200/80 flex items-center justify-center text-emerald-600 shrink-0">
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
              Execution & Strategy
            </h2>
            <p className="text-[10px] sm:text-xs text-slate-500 font-medium">
              Conditions, session & timeframes
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3.5 sm:gap-5">
          {/* Entry Condition * (Custom Input & Dropdown) */}
          <div className="flex flex-col gap-1 sm:gap-2 relative" ref={entryConditionRef}>
            <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
              Entry Condition <span className="text-rose-500">*</span>
            </label>

            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Enter or select entry condition..."
                {...register('entryCondition')}
                onClick={() => setIsEntryConditionOpen(true)}
                className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 pr-9 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-2xs"
              />
              <button
                type="button"
                onClick={() => setIsEntryConditionOpen(!isEntryConditionOpen)}
                className="absolute right-3 p-1 text-emerald-600 hover:text-emerald-700 cursor-pointer"
              >
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 stroke-[2.5] ${isEntryConditionOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsEntryConditionOpen(false);
                navigate('/journal/strategies');
              }}
              className="text-[11px] sm:text-xs font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer self-start flex items-center gap-1 transition-colors mt-0.5"
            >
              + Add new entry condition (Strategy Builder)
            </button>

            {/* Custom Entry Condition Floating Menu with Strategy Builder Integration */}
            {isEntryConditionOpen && (
              <div className="absolute left-0 right-0 top-[65px] sm:top-[75px] bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl shadow-xl z-30 overflow-hidden flex flex-col divide-y divide-slate-100 max-h-72 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
                {/* 1. Saved Strategies from Strategy Builder */}
                {strategies && strategies.length > 0 && (
                  <div className="flex flex-col">
                    <div className="px-3 sm:px-4 py-2 bg-slate-50 border-b border-slate-100 text-[10px] sm:text-xs font-black text-slate-500 uppercase tracking-wider">
                      <span>🎯 Saved Strategies (Strategy Builder)</span>
                    </div>

                    {strategies.map((strat) => {
                      const isSelected = selectedStrategyId === strat._id || selectedEntryCondition === strat.name;
                      const ruleCount = strat.rules ? strat.rules.length : 0;
                      const condCount = strat.conditions ? strat.conditions.length : 0;
                      const isAdmin = strat.source === 'ADMIN';
                      return (
                        <div
                          key={strat._id}
                          onClick={() => {
                            setValue('entryCondition', strat.name);
                            setSelectedStrategyId(strat._id);
                            setCheckedStrategyRules({});
                            setCheckedStrategyConditions({});
                            setIsEntryConditionOpen(false);
                          }}
                          className={`px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between hover:bg-emerald-50/70 cursor-pointer transition-colors ${
                            isSelected ? 'bg-emerald-50 text-emerald-800 font-extrabold' : 'text-slate-800 font-semibold'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Target className={`w-4 h-4 shrink-0 ${isSelected ? 'text-emerald-600' : 'text-slate-400'}`} />
                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs truncate font-bold">{strat.name}</span>
                                <span
                                  className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded ${
                                    isAdmin
                                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                      : 'bg-purple-100 text-purple-800 border border-purple-200'
                                  }`}
                                >
                                  {isAdmin ? 'Admin' : 'My Strategy'}
                                </span>
                              </div>
                              {strat.segment && (
                                <span className="text-[10px] text-slate-400 font-medium truncate">{strat.segment}</span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100/80 text-emerald-700">
                              {condCount > 0 ? `${condCount} Cond / ` : ''}{ruleCount} {ruleCount === 1 ? 'Rule' : 'Rules'}
                            </span>
                            {isSelected && (
                              <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 2. Custom User Entry Conditions */}
                {entryConditions.length > 0 && (
                  <div className="flex flex-col">
                    <div className="px-3 sm:px-4 py-1.5 bg-slate-50/80 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                      Custom Entry Conditions
                    </div>
                    {entryConditions.map((cond) => (
                      <div
                        key={cond}
                        onClick={() => {
                          setValue('entryCondition', cond);
                          setSelectedStrategyId('');
                          setIsEntryConditionOpen(false);
                        }}
                        className={`px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between hover:bg-emerald-50/60 cursor-pointer transition-colors ${
                          selectedEntryCondition === cond ? 'bg-emerald-50/80 text-emerald-700 font-extrabold' : 'text-slate-800 font-semibold'
                        }`}
                      >
                        <span className="text-xs">{cond}</span>
                        <div className="flex items-center gap-1.5">
                          {selectedEntryCondition === cond && (
                            <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 stroke-[2.5]" />
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteEntryCondition(cond);
                            }}
                            className="p-1 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                            title="Delete condition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between p-2 sm:p-2.5 bg-emerald-50/50">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEntryConditionOpen(false);
                      navigate('/journal/strategies');
                    }}
                    className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
                    <span>+ Strategy Builder</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Strategy Conditions & Rules Verification Checklist Card */}
          {selectedStrategyObj && ((selectedStrategyObj.rules && selectedStrategyObj.rules.length > 0) || (selectedStrategyObj.conditions && selectedStrategyObj.conditions.length > 0)) && (
            isRulesDone ? (
              <div className="p-3.5 bg-emerald-50/80 border border-emerald-300 rounded-xl sm:rounded-2xl flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-extrabold text-emerald-950 block leading-tight">
                      Strategy Conditions & Rules Confirmed for "{selectedStrategyObj.name}"
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700">
                      {Object.values(checkedStrategyConditions).filter(Boolean).length} / {selectedStrategyObj.conditions?.length || 0} conditions met • {Object.values(checkedStrategyRules).filter(Boolean).length} / {selectedStrategyObj.rules?.length || 0} rules satisfied
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsRulesDone(false)}
                  className="text-[11px] font-extrabold text-emerald-800 hover:text-emerald-900 bg-white border border-emerald-300 px-3 py-1.5 rounded-xl shadow-2xs hover:bg-emerald-50 transition-all cursor-pointer"
                >
                  Edit Checklist
                </button>
              </div>
            ) : (
              <div className="p-3.5 sm:p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl sm:rounded-2xl flex flex-col gap-4 shadow-xs">
                {/* Header Container with Responsive Flex Layout for Mobile */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-200/70 pb-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 stroke-[2.2] mt-0.5" />
                    <div className="flex flex-col min-w-0 gap-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                          Strategy Verification: {selectedStrategyObj.name}
                        </span>
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase shrink-0 ${selectedStrategyObj.source === 'ADMIN' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-purple-100 text-purple-800 border border-purple-200'}`}>
                          {selectedStrategyObj.source === 'ADMIN' ? 'Admin Predefined' : 'My Strategy'}
                        </span>
                      </div>
                      <span className="text-[10px] sm:text-xs text-slate-500 font-medium leading-normal">
                        Track setup conditions met & rules followed (Optional for journaling)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto pt-1 sm:pt-0 border-t sm:border-t-0 border-emerald-200/40">
                    <button
                      type="button"
                      onClick={() => {
                        const allConds = {};
                        (selectedStrategyObj.conditions || []).forEach((_, idx) => {
                          allConds[idx] = true;
                        });
                        setCheckedStrategyConditions(allConds);

                        const allRules = {};
                        (selectedStrategyObj.rules || []).forEach((_, idx) => {
                          allRules[idx] = true;
                        });
                        setCheckedStrategyRules(allRules);
                        toast.success('Checked all items!');
                      }}
                      className="flex-1 sm:flex-none justify-center text-[10px] sm:text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-white border border-emerald-200 px-3 py-1.5 rounded-lg shadow-2xs hover:bg-emerald-50 transition-colors cursor-pointer text-center"
                    >
                      Check All ✓
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsRulesDone(true);
                        toast.success(`Strategy checklist confirmed & done!`);
                      }}
                      className="flex-1 sm:flex-none justify-center text-[10px] sm:text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 border border-emerald-600 px-3 py-1.5 rounded-lg shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1 text-center"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Done ✓</span>
                    </button>
                  </div>
                </div>

                {/* Conditions Checklist Section */}
                {selectedStrategyObj.conditions && selectedStrategyObj.conditions.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
                      📋 Setup Conditions Met ({Object.values(checkedStrategyConditions).filter(Boolean).length} / {selectedStrategyObj.conditions.length})
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedStrategyObj.conditions.map((cond, idx) => {
                        const isChecked = !!checkedStrategyConditions[idx];
                        return (
                          <div
                            key={idx}
                            onClick={() => {
                              setCheckedStrategyConditions((prev) => ({ ...prev, [idx]: !prev[idx] }));
                            }}
                            className={`p-2.5 rounded-xl border flex items-center justify-between gap-2.5 cursor-pointer transition-all ${
                              isChecked
                                ? 'bg-white border-emerald-500 text-emerald-950 shadow-xs font-bold'
                                : 'bg-white/80 border-slate-200/90 text-slate-700 hover:bg-white'
                            }`}
                          >
                            <div className="flex items-start gap-2 min-w-0">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {}}
                                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer shrink-0 mt-0.5"
                              />
                              <span className="text-xs font-semibold leading-snug break-words">{cond}</span>
                            </div>
                            {isChecked && <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5] shrink-0" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Rules Checklist Section */}
                {selectedStrategyObj.rules && selectedStrategyObj.rules.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
                      🛡️ Execution Rules Followed ({Object.values(checkedStrategyRules).filter(Boolean).length} / {selectedStrategyObj.rules.length})
                    </span>
                    <div className="flex flex-col gap-2">
                      {selectedStrategyObj.rules.map((rule, idx) => {
                        const isChecked = !!checkedStrategyRules[idx];
                        return (
                          <div
                            key={idx}
                            onClick={() => {
                              setCheckedStrategyRules((prev) => ({ ...prev, [idx]: !prev[idx] }));
                            }}
                            className={`p-2.5 sm:p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                              isChecked
                                ? 'bg-white border-purple-400 text-purple-950 shadow-xs font-bold'
                                : 'bg-white/80 border-slate-200/90 text-slate-700 hover:bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {}}
                                className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500 cursor-pointer shrink-0"
                              />
                              <span className="text-xs font-semibold leading-normal">{rule}</span>
                            </div>
                            {isChecked && <Check className="w-4 h-4 text-purple-600 stroke-[2.5] shrink-0" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] font-extrabold pt-1 border-t border-emerald-200/60">
                  <span className="text-slate-600">
                    Journaling Context Saved
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setIsRulesDone(true);
                      toast.success(`Strategy checklist confirmed & done!`);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-95 transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Done ✓</span>
                  </button>
                </div>
              </div>
            )
          )}

          {/* Row 1: Select Session * & Trade Type * */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            {/* Select Session * */}
            <div className="flex flex-col gap-1 sm:gap-1.5 relative" ref={sessionRef}>
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Select Session <span className="text-rose-500">*</span>
              </label>

              <div
                onClick={() => setIsSessionOpen(!isSessionOpen)}
                className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 flex items-center justify-between text-xs font-semibold cursor-pointer shadow-2xs hover:border-emerald-400 transition-all select-none"
              >
                <span className={selectedSession ? 'text-slate-800 font-bold' : 'text-slate-400'}>
                  {selectedSession || 'Select Session'}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 transition-transform duration-200 stroke-[2.5] ${isSessionOpen ? 'rotate-180' : ''}`} />
              </div>

              {isSessionOpen && (
                <div className="absolute left-0 right-0 top-[60px] sm:top-[72px] bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl shadow-xl z-30 overflow-hidden flex flex-col divide-y divide-slate-100 max-h-56 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
                  {['Morning', 'Afternoon', 'Evening', 'Night'].map((sess) => (
                    <div
                      key={sess}
                      onClick={() => {
                        setValue('tradingSession', sess);
                        setIsSessionOpen(false);
                      }}
                      className={`px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between hover:bg-emerald-50/60 cursor-pointer transition-colors ${
                        selectedSession === sess ? 'bg-emerald-50/80 text-emerald-700 font-extrabold' : 'text-slate-800 font-semibold'
                      }`}
                    >
                      <span className="text-xs">{sess}</span>
                      {selectedSession === sess && (
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 stroke-[2.5]" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Trade Type * */}
            <div className="flex flex-col gap-1 sm:gap-1.5 relative" ref={strategyTypeRef}>
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Trade Type <span className="text-rose-500">*</span>
              </label>

              <div
                onClick={() => setIsStrategyTypeOpen(!isStrategyTypeOpen)}
                className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 flex items-center justify-between text-xs font-semibold cursor-pointer shadow-2xs hover:border-emerald-400 transition-all select-none"
              >
                <span className={selectedStrategyType ? 'text-slate-800 font-bold' : 'text-slate-400'}>
                  {selectedStrategyType || 'Select Trade Type'}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 transition-transform duration-200 stroke-[2.5] ${isStrategyTypeOpen ? 'rotate-180' : ''}`} />
              </div>

              {isStrategyTypeOpen && (
                <div className="absolute left-0 right-0 top-[60px] sm:top-[72px] bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl shadow-xl z-30 overflow-hidden flex flex-col divide-y divide-slate-100 max-h-56 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
                  {['Equity / Stock', 'Options', 'Futures', 'Intraday', 'Swing Trade', 'Scalp Trade', 'Position Trade'].map((tt) => (
                    <div
                      key={tt}
                      onClick={() => {
                        setValue('strategyTradeType', tt);
                        setIsStrategyTypeOpen(false);
                      }}
                      className={`px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between hover:bg-emerald-50/60 cursor-pointer transition-colors ${
                        selectedStrategyType === tt ? 'bg-emerald-50/80 text-emerald-700 font-extrabold' : 'text-slate-800 font-semibold'
                      }`}
                    >
                      <span className="text-xs">{tt}</span>
                      {selectedStrategyType === tt && (
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 stroke-[2.5]" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Row 2: Analysis TimeFrame * & Entry TimeFrame * */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            {/* Analysis TimeFrame * */}
            <div className="flex flex-col gap-1 sm:gap-1.5 relative" ref={analysisTfRef}>
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Analysis TimeFrame <span className="text-rose-500">*</span>
              </label>

              <div
                onClick={() => setIsAnalysisTfOpen(!isAnalysisTfOpen)}
                className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 flex items-center justify-between text-xs font-semibold cursor-pointer shadow-2xs hover:border-emerald-400 transition-all select-none"
              >
                <span className={selectedAnalysisTf ? 'text-slate-800 font-bold' : 'text-slate-400'}>
                  {selectedAnalysisTf || 'Select TF'}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 transition-transform duration-200 stroke-[2.5] ${isAnalysisTfOpen ? 'rotate-180' : ''}`} />
              </div>

              {isAnalysisTfOpen && (
                <div className="absolute left-0 right-0 top-[60px] sm:top-[72px] bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl shadow-xl z-30 overflow-hidden flex flex-col divide-y divide-slate-100 max-h-56 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
                  {['1m', '3m', '5m', '15m', '30m', '1h', '4h', '1D', '1W'].map((tf) => (
                    <div
                      key={tf}
                      onClick={() => {
                        setValue('analysisTimeframe', tf);
                        setIsAnalysisTfOpen(false);
                      }}
                      className={`px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between hover:bg-emerald-50/60 cursor-pointer transition-colors ${
                        selectedAnalysisTf === tf ? 'bg-emerald-50/80 text-emerald-700 font-extrabold' : 'text-slate-800 font-semibold'
                      }`}
                    >
                      <span className="text-xs">{tf}</span>
                      {selectedAnalysisTf === tf && (
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 stroke-[2.5]" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Entry TimeFrame * */}
            <div className="flex flex-col gap-1 sm:gap-1.5 relative" ref={entryTfRef}>
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Entry TimeFrame <span className="text-rose-500">*</span>
              </label>

              <div
                onClick={() => setIsEntryTfOpen(!isEntryTfOpen)}
                className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 flex items-center justify-between text-xs font-semibold cursor-pointer shadow-2xs hover:border-emerald-400 transition-all select-none"
              >
                <span className={selectedEntryTf ? 'text-slate-800 font-bold' : 'text-slate-400'}>
                  {selectedEntryTf || 'Select TF'}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 transition-transform duration-200 stroke-[2.5] ${isEntryTfOpen ? 'rotate-180' : ''}`} />
              </div>

              {isEntryTfOpen && (
                <div className="absolute left-0 right-0 top-[60px] sm:top-[72px] bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl shadow-xl z-30 overflow-hidden flex flex-col divide-y divide-slate-100 max-h-56 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
                  {['15s', '1m', '3m', '5m', '15m', '30m', '1h', '4h', '1D', '1W'].map((tf) => (
                    <div
                      key={tf}
                      onClick={() => {
                        setValue('entryTimeframe', tf);
                        setIsEntryTfOpen(false);
                      }}
                      className={`px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between hover:bg-emerald-50/60 cursor-pointer transition-colors ${
                        selectedEntryTf === tf ? 'bg-emerald-50/80 text-emerald-700 font-extrabold' : 'text-slate-800 font-semibold'
                      }`}
                    >
                      <span className="text-xs">{tf}</span>
                      {selectedEntryTf === tf && (
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 stroke-[2.5]" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ---------------------------------------------------- */}
      {/* 2. ENTRY, EXIT & RISK                                */}
      {/* ---------------------------------------------------- */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-2xs hover:shadow-xs transition-all flex flex-col gap-3.5 sm:gap-5"
      >
        {/* Card Header matching User Screenshot */}
        <div className="flex items-center gap-2.5 sm:gap-3 pb-2.5 sm:pb-3 border-b border-slate-100">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-100/70 border border-emerald-200/80 flex items-center justify-center text-emerald-600 shrink-0">
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2] rotate-45" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
              Entry, Exit & Risk
            </h2>
            <p className="text-[10px] sm:text-xs text-slate-500 font-medium">
              Prices, quantity, stop loss & P/L
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3.5 sm:gap-5">
          {/* Top Estimated P&L Box matching Screenshot */}
          <div className="bg-slate-100/80 border border-slate-200/70 rounded-xl sm:rounded-2xl p-3 sm:p-4 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs font-bold text-slate-500">
                Estimated P&L
              </span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span
                className={`text-lg sm:text-2xl font-black font-mono tracking-tight ${
                  grossPnL > 0
                    ? 'text-emerald-600'
                    : grossPnL < 0
                    ? 'text-rose-600'
                    : 'text-slate-800'
                }`}
              >
                {formatCurrency(grossPnL, 'INR', true)}
              </span>
            </div>
          </div>

          {/* Row 1: Entry Quantity * & Stop Loss * (Grid 2 cols) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            {/* Entry Quantity * */}
            <div className="flex flex-col gap-1 sm:gap-1.5">
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Entry Quantity <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  step="any"
                  placeholder="Enter qty"
                  {...register('entryQuantity', { required: 'Entry quantity is required', min: 0.0001 })}
                  className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 pl-9 sm:pl-11 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono shadow-2xs"
                />
                <div className="absolute left-3 flex items-center justify-center p-1 rounded-md bg-slate-100 text-slate-500 text-[9px] sm:text-[10px] font-bold font-mono border border-slate-200/60">
                  $:
                </div>
              </div>
            </div>

            {/* Stop Loss * */}
            <div className="flex flex-col gap-1 sm:gap-1.5">
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Stop Loss <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  step="any"
                  placeholder="Enter SL"
                  {...register('stopLoss')}
                  className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 pl-9 sm:pl-11 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono shadow-2xs"
                />
                <div className="absolute left-3 flex items-center justify-center p-1 rounded-md bg-slate-100 text-slate-500 text-[9px] sm:text-[10px] font-bold font-mono border border-slate-200/60">
                  $:
                </div>
              </div>
            </div>
          </div>

          {/* Note below Row 1 */}
          <p className="text-[9.5px] sm:text-xs font-medium text-slate-500 -mt-1.5 sm:-mt-2">
            Note :- Enter the total quantity (e.g. 750), not just number of lots (e.g. 3).
          </p>

          {/* Row 2: Entry Price * & Exit Price * (Grid 2 cols) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            {/* Entry Price * */}
            <div className="flex flex-col gap-1 sm:gap-1.5">
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Entry Price <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  step="any"
                  placeholder="Entry price"
                  {...register('entryPrice', { required: 'Entry price is required', min: 0.0001 })}
                  className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 pl-8 sm:pl-10 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono shadow-2xs"
                />
                <span className="text-xs sm:text-sm font-bold text-emerald-600 absolute left-3 pointer-events-none">
                  ₹
                </span>
              </div>
            </div>

            {/* Exit Price * */}
            <div className="flex flex-col gap-1 sm:gap-1.5">
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Exit Price <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  step="any"
                  placeholder="Exit price"
                  {...register('exitPrice', { required: 'Exit price is required', min: 0.0001 })}
                  className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 pl-8 sm:pl-10 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono shadow-2xs"
                />
                <span className="text-xs sm:text-sm font-bold text-emerald-600 absolute left-3 pointer-events-none">
                  ₹
                </span>
              </div>
            </div>
          </div>

          {/* Row 3: Exit Quantity * & Profit/Loss * (Grid 2 cols) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            {/* Exit Quantity * */}
            <div className="flex flex-col gap-1 sm:gap-1.5">
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Exit Quantity <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  step="any"
                  placeholder="Exit qty"
                  {...register('exitQuantity')}
                  className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 pl-9 sm:pl-11 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono shadow-2xs"
                />
                <div className="absolute left-3 flex items-center justify-center p-1 rounded-md bg-slate-100 text-slate-500 text-[9px] sm:text-[10px] font-bold font-mono border border-slate-200/60">
                  $:
                </div>
              </div>
            </div>

            {/* Profit/Loss * */}
            <div className="flex flex-col gap-1 sm:gap-1.5">
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Profit/Loss <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  step="any"
                  placeholder="0"
                  value={isManualPnL ? pnlOverride : (grossPnL !== undefined ? grossPnL : '')}
                  onChange={(e) => {
                    setIsManualPnL(true);
                    setValue('pnlOverride', e.target.value);
                  }}
                  className={`w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 pl-8 sm:pl-10 text-xs sm:text-sm font-bold font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-2xs ${
                    grossPnL > 0
                      ? 'text-emerald-600'
                      : grossPnL < 0
                      ? 'text-rose-600'
                      : 'text-slate-800'
                  }`}
                />
                <span className="text-xs sm:text-sm font-bold text-emerald-600 absolute left-3 pointer-events-none">
                  ₹
                </span>
              </div>
            </div>
          </div>

          {/* Note below Profit/Loss */}
          <p className="text-[9.5px] sm:text-xs font-medium text-slate-500 -mt-1.5 sm:-mt-2">
            Note :- If you find any kind of miscalculation then you can enter the profit/loss amount manually
          </p>

          {/* Row 4: Exit Date * & Exit Condition * (Grid 2 cols) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            {/* Exit Date * */}
            <div className="flex flex-col gap-1 sm:gap-1.5">
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Exit Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type="date"
                  {...register('exitDate', { required: 'Exit date is required' })}
                  className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 pl-9 sm:pl-11 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer shadow-2xs"
                />
                <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 absolute left-3 pointer-events-none stroke-[2.2]" />
              </div>
            </div>

            {/* Exit Condition * (Custom Floating Input & Dropdown) */}
            <div className="flex flex-col gap-1 sm:gap-1.5 relative" ref={exitConditionRef}>
              <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                Exit Condition <span className="text-rose-500">*</span>
              </label>

              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder="Enter or select exit condition..."
                  {...register('exitCondition')}
                  onClick={() => setIsExitConditionOpen(true)}
                  className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 pr-9 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setIsExitConditionOpen(!isExitConditionOpen)}
                  className="absolute right-3 p-1 text-emerald-600 hover:text-emerald-700 cursor-pointer"
                >
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 stroke-[2.5] ${isExitConditionOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsExitConditionOpen(false);
                  setShowAddExitModal(true);
                }}
                className="text-[11px] sm:text-xs font-bold text-rose-500 hover:text-rose-600 cursor-pointer self-start flex items-center gap-1 transition-colors mt-0.5"
              >
                + Add new exit condition
              </button>

              {/* Custom Floating Exit Condition Menu */}
              {isExitConditionOpen && (
                <div className="absolute left-0 right-0 top-[65px] sm:top-[75px] bg-white border border-slate-200/90 rounded-xl sm:rounded-2xl shadow-xl z-30 overflow-hidden flex flex-col divide-y divide-slate-100 max-h-56 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
                  {exitConditions.length > 0 ? (
                    exitConditions.map((cond) => (
                      <div
                        key={cond}
                        onClick={() => {
                          setValue('exitCondition', cond);
                          setIsExitConditionOpen(false);
                        }}
                        className={`px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between hover:bg-emerald-50/60 cursor-pointer transition-colors ${
                          selectedExitCondition === cond ? 'bg-emerald-50/80 text-emerald-700 font-extrabold' : 'text-slate-800 font-semibold'
                        }`}
                      >
                        <span className="text-xs">{cond}</span>
                        <div className="flex items-center gap-1.5">
                          {selectedExitCondition === cond && (
                            <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 stroke-[2.5]" />
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteExitCondition(cond);
                            }}
                            className="p-1 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                            title="Delete condition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="px-3 sm:px-4 py-3 text-xs text-slate-400 font-medium">
                      No custom exit conditions added yet. Type directly above or click below to add one.
                    </div>
                  )}

                  <div
                    onClick={() => {
                      setIsExitConditionOpen(false);
                      setShowAddExitModal(true);
                    }}
                    className="px-3 sm:px-4 py-2.5 sm:py-3 bg-emerald-50/70 hover:bg-emerald-100/70 border-t border-emerald-100 flex items-center gap-2 font-bold text-xs text-emerald-700 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 stroke-[2.5]" />
                    <span>Add new exit condition...</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Row 6: Brokerage * with Percentage Toggle & Dynamic Calculated Amount */}
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="flex flex-col gap-1 sm:gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                  Brokerage <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-[10px] sm:text-xs font-semibold text-slate-600">
                    Percentage wise %
                  </span>
                  {/* Custom Toggle Switch (Green when ON) */}
                  <button
                    type="button"
                    onClick={() => setValue('brokerageType', brokerageType === 'percentage' ? 'fixed' : 'percentage')}
                    className={`w-9 sm:w-11 h-5 sm:h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center ${
                      brokerageType === 'percentage' ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`w-4 sm:w-5 h-4 sm:h-5 bg-white rounded-full shadow-md transform transition-transform ${
                        brokerageType === 'percentage' ? 'translate-x-4 sm:translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="relative flex items-center">
                <input
                  type="number"
                  step="any"
                  placeholder={brokerageType === 'percentage' ? 'Enter brokerage percentage' : 'Enter brokerage amount'}
                  {...register('brokerageValue')}
                  className="w-full bg-white border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 pl-8 sm:pl-10 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-mono shadow-2xs"
                />
                <span className="text-xs sm:text-sm font-bold text-emerald-600 absolute left-3 pointer-events-none">
                  {brokerageType === 'percentage' ? '%' : '₹'}
                </span>
              </div>
            </div>

            {/* Calculated Brokerage Amount Field when Percentage mode is ON */}
            {brokerageType === 'percentage' && (
              <div className="flex flex-col gap-1 sm:gap-1.5 animate-in fade-in duration-200">
                <label className="text-[10px] sm:text-xs font-extrabold text-slate-800">
                  Brokerage Amount <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    readOnly
                    value={calculatedBrokerage.toFixed(2)}
                    className="w-full bg-slate-50/80 border border-emerald-200/80 rounded-xl sm:rounded-2xl py-2.5 sm:py-3.5 px-3 sm:px-4 pl-8 sm:pl-10 text-xs font-bold text-slate-800 font-mono focus:outline-none shadow-2xs"
                  />
                  <span className="text-xs sm:text-sm font-bold text-emerald-600 absolute left-3 pointer-events-none">
                    ₹
                  </span>
                </div>
                <p className="text-[9.5px] sm:text-xs font-medium text-slate-500 mt-0.5">
                  Note :- Brokerage is based on profit and the percentage entered.
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* ---------------------------------------------------- */}
      {/* 4. PSYCHOLOGY & NOTES                                */}
      {/* ---------------------------------------------------- */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-2xs hover:shadow-xs transition-all flex flex-col gap-3.5 sm:gap-5"
      >
        <div className="flex items-center pb-2.5 sm:pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-emerald-50 text-emerald-600">
              <Smile className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-800 tracking-tight">
                4. Psychology & Notes
              </h2>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Log emotional state, trade remarks, and chart screenshots</p>
            </div>
          </div>
        </div>

        {/* Trader Mindset & Psychology Selection (14 Expanded Moods) */}
        <div className="flex flex-col gap-1.5 sm:gap-2">
          <label className="text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider">
            Trader Mindset / Mood
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-1.5 sm:gap-2.5">
            {MOOD_OPTIONS.map((m) => {
              const isSelected = selectedMood === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMood(m.id)}
                  className={`flex flex-col items-center justify-center p-2 sm:p-3 rounded-xl sm:rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? `${m.bg} border-2 font-bold scale-[1.03] shadow-2xs`
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-lg sm:text-2xl mb-0.5 sm:mb-1">{m.emoji}</span>
                  <span className="text-[10px] sm:text-xs font-bold truncate max-w-full">{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Trade Remark Textarea */}
        <div className="flex flex-col gap-1 sm:gap-1.5">
          <label className="text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider">
            Trade Remark / Journal Notes
          </label>
          <textarea
            rows={4}
            placeholder="Write trade rationale, rules followed, emotions experienced, or key setup observations..."
            {...register('tradeRemark')}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl p-3 sm:p-4 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all leading-relaxed"
          />
        </div>
      </motion.div>

      {/* ---------------------------------------------------- */}
      {/* 5. STICKY SAAS WEB ACTION BAR & SUBMIT BUTTON        */}
      {/* ---------------------------------------------------- */}
      <div className="fixed bottom-0 left-0 md:left-64 right-0 z-30 bg-white/95 dark:bg-[#101814]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-[#26382E] py-2.5 sm:py-3.5 px-3 sm:px-4 md:px-8 shadow-xl transition-colors duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 sm:gap-4">
          {/* Summary Pills */}
          <div className="hidden sm:flex items-center gap-4">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#94A3B8]">Net Estimated P&L</span>
              <span className={`text-base font-extrabold font-mono ${netPnL >= 0 ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-rose-600 dark:text-[#EF4444]'}`}>
                {formatCurrency(netPnL, 'INR', true)}
              </span>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-[#26382E]" />
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-[#94A3B8]">Mindset:</span>
              <span className="text-xs font-bold text-slate-800 dark:text-[#F8FAFC] bg-slate-100 dark:bg-[#151F1A] border border-transparent dark:border-[#26382E] px-2.5 py-1 rounded-xl">
                {MOOD_OPTIONS.find((m) => m.id === selectedMood)?.emoji} {MOOD_OPTIONS.find((m) => m.id === selectedMood)?.label}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => {
                reset();
                setScreenshots([]);
                toast.success('Form reset');
              }}
              className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl text-[11px] sm:text-xs font-bold text-slate-600 dark:text-[#F8FAFC] hover:text-slate-900 bg-slate-100 dark:bg-[#151F1A] hover:bg-slate-200 dark:hover:bg-[#1A2820] border border-transparent dark:border-[#26382E] transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Reset
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex-1 sm:flex-initial px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl text-[11px] sm:text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 active:scale-95 transition-all shadow-md shadow-emerald-600/20 cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
              <span>{isEdit ? 'Update Trade' : 'Save Trade'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* DYNAMIC MODALS FOR ADDING NEW CONDITIONS            */}
      {/* ---------------------------------------------------- */}
      {/* Entry Condition Modal */}
      {showAddEntryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Add New Entry Condition</h3>
              <button onClick={() => setShowAddEntryModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              placeholder="e.g. Fibonacci Retracement 61.8%"
              value={newEntryInput}
              onChange={(e) => setNewEntryInput(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddEntryModal(false)}
                className="px-3 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddNewEntryCondition}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500"
              >
                Add Condition
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Condition Modal */}
      {showAddExitModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Add New Exit Condition</h3>
              <button onClick={() => setShowAddExitModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              placeholder="e.g. Trendline Breakdown"
              value={newExitInput}
              onChange={(e) => setNewExitInput(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddExitModal(false)}
                className="px-3 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddNewExitCondition}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500"
              >
                Add Condition
              </button>
            </div>
          </div>
        </div>
      )}
      </form>

      {/* Create / Manage Trading Account Modal */}
      <CreateAccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        initialStep={modalInitialStep}
        selectedAccountId={selectedAccountId}
        onSelectAccount={(acc) => {
          if (acc && acc._id) {
            setValue('accountId', acc._id);
          }
        }}
        onAccountCreated={(newAcc) => {
          if (newAcc && newAcc._id) {
            setValue('accountId', newAcc._id);
          }
        }}
      />
    </>
  );
};

export default AddTradeForm;
