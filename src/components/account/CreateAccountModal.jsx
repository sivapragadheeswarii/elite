
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { createAccount, fetchAccounts, deleteAccount } from '../../redux/slices/accountSlice';
import {
  ChevronLeft,
  Briefcase,
  User,
  Plus,
  Check,
  X,
  Wallet,
  Trash2,
  Globe,
  Coins,
  Info,
  TrendingUp,
  SquarePen,
} from 'lucide-react';
import toast from 'react-hot-toast';

const CreateAccountModal = ({
  isOpen,
  onClose,
  initialStep = 'create', // 'create' | 'accounts'
  onAccountCreated,
  onSelectAccount,
  selectedAccountId = null,
}) => {
  const dispatch = useDispatch();
  const { accounts } = useSelector((state) => state.account);
  const [step, setStep] = useState(initialStep); // 'accounts' | 'create'

  useEffect(() => {
    if (isOpen) {
      setStep(initialStep);
      dispatch(fetchAccounts());
    }
  }, [isOpen, initialStep, dispatch]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      accountName: '',
      forexBalance: '',
      cryptoBalance: '',
      stockBalance: '',
      remark: '',
    },
  });

  if (!isOpen) return null;

  const handleSaveBalances = async (data) => {
    try {
      const payload = {
        accountName: data.accountName,
        forexBalance: data.forexBalance ? Number(data.forexBalance) : 0,
        cryptoBalance: data.cryptoBalance ? Number(data.cryptoBalance) : 0,
        stockBalance: data.stockBalance ? Number(data.stockBalance) : 0,
        remark: data.remark || '',
        brokerName: data.accountName,
      };

      const result = await dispatch(createAccount(payload));
      if (createAccount.fulfilled.match(result)) {
        const createdAcc = result.payload;
        toast.success(`Account "${data.accountName}" created successfully!`);
        reset();
        if (onAccountCreated) {
          onAccountCreated(createdAcc);
        }
        onClose();
      } else {
        toast.error(result.payload?.message || 'Failed to create account');
      }
    } catch (err) {
      toast.error('Failed to create account');
    }
  };

  const handleSelectAccountItem = (acc) => {
    if (onSelectAccount) {
      onSelectAccount(acc);
    }
    onClose();
  };

  const handleDeleteAccount = async (e, accId, accName) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${accName}"?`)) {
      try {
        await dispatch(deleteAccount(accId));
        toast.success(`Account "${accName}" deleted successfully`);
      } catch (err) {
        toast.error('Failed to delete account');
      }
    }
  };

  const modalJSX = (
    <div className="fixed inset-0 z-[9999] bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white dark:bg-[#0D1B15] border border-[#E2E8F0] dark:border-[#1F3A2E] rounded-2xl sm:rounded-[32px] max-w-md w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200 relative my-auto">
        
        {/* ========================================================================= */}
        {/* STEP 1: ACCOUNTS LIST VIEW                                                 */}
        {/* ========================================================================= */}
        {step === 'accounts' && (
          <div className="flex flex-col h-full p-4 sm:p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-3.5 sm:mb-5">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-emerald-50 dark:bg-[#12231C] text-emerald-600 dark:text-[#10B981] border border-emerald-100 dark:border-[#1F3A2E] shrink-0">
                  <Wallet className="w-4.5 h-4.5 sm:w-5.5 sm:h-5.5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">Trading Accounts</h2>
                  <p className="text-[10px] sm:text-xs text-[#64748B] dark:text-[#94A3B8] font-semibold">Select active portfolio workspace</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 dark:bg-[#12231C] hover:bg-slate-200/80 dark:hover:bg-[#172D24] flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer shrink-0"
                title="Close"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Content Body */}
            {accounts && accounts.length > 0 ? (
              <div className="flex flex-col gap-2.5 sm:gap-3.5 overflow-y-auto pr-1 my-auto max-h-[60vh]">
                <div className="flex items-center justify-between mb-0.5">
                  <p className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-wider">
                    Your Accounts ({accounts.length})
                  </p>
                </div>

                {accounts.map((acc) => {
                  const isSelected = selectedAccountId === acc._id;
                  const totalBal = acc.currentBalance || acc.initialBalance || 0;
                  
                  // Compute clean subtitle text
                  const subtitleText =
                    acc.remark && acc.remark.trim() !== ''
                      ? acc.remark
                      : acc.brokerName && acc.brokerName !== acc.accountName
                      ? acc.brokerName
                      : 'Live Trading Portfolio';

                  return (
                    <div
                      key={acc._id}
                      onClick={() => handleSelectAccountItem(acc)}
                      className={`w-full p-3 sm:p-4 rounded-xl sm:rounded-2xl border transition-all cursor-pointer flex flex-col gap-2 sm:gap-2.5 group ${
                        isSelected
                          ? 'bg-emerald-50/70 dark:bg-[#12231C] border-emerald-500 dark:border-[#10B981] ring-2 ring-emerald-500/20 shadow-xs'
                          : 'bg-slate-50/80 dark:bg-[#12231C]/60 border-[#E2E8F0] dark:border-[#1F3A2E] hover:bg-white dark:hover:bg-[#12231C] hover:border-emerald-300 hover:shadow-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2.5 sm:gap-3">
                        <div className="flex items-center gap-2.5 sm:gap-3.5 truncate">
                          <div className={`p-2 sm:p-3 rounded-xl sm:rounded-2xl shrink-0 transition-transform group-hover:scale-105 ${isSelected ? 'bg-emerald-500 text-white' : 'bg-emerald-100/80 dark:bg-[#172D24] text-emerald-700 dark:text-[#10B981]'}`}>
                            <Wallet className="w-4 h-4 sm:w-5 sm:h-5" />
                          </div>
                          <div className="flex flex-col truncate">
                            <span className="text-xs sm:text-base font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight truncate">
                              {acc.accountName}
                            </span>
                            <span className="text-[10px] sm:text-xs text-[#64748B] dark:text-[#94A3B8] font-semibold truncate">
                              {subtitleText}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                          <span className="text-xs sm:text-base font-mono font-black text-[#0F172A] dark:text-[#F8FAFC]">
                            ₹{totalBal.toLocaleString()}
                          </span>
                          {isSelected && (
                            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                              <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={(e) => handleDeleteAccount(e, acc._id, acc.accountName)}
                            className="p-1 sm:p-1.5 rounded-lg sm:rounded-xl text-[#64748B] dark:text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            title="Delete account"
                          >
                            <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Segment Balances Badges */}
                      {(acc.forexBalance > 0 || acc.cryptoBalance > 0 || acc.stockBalance > 0) && (
                        <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap pt-1 border-t border-[#E2E8F0] dark:border-[#1F3A2E]">
                          {acc.forexBalance > 0 && (
                            <span className="text-[9.5px] sm:text-[11px] bg-blue-50 dark:bg-[#12231C] text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30 px-2 sm:px-2.5 py-0.5 rounded-md sm:rounded-lg font-black font-mono">
                              Forex: ${acc.forexBalance}
                            </span>
                          )}
                          {acc.cryptoBalance > 0 && (
                            <span className="text-[9.5px] sm:text-[11px] bg-purple-50 dark:bg-[#12231C] text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-500/30 px-2 sm:px-2.5 py-0.5 rounded-md sm:rounded-lg font-black font-mono">
                              Crypto: ${acc.cryptoBalance}
                            </span>
                          )}
                          {acc.stockBalance > 0 && (
                            <span className="text-[9.5px] sm:text-[11px] bg-amber-50 dark:bg-[#12231C] text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30 px-2 sm:px-2.5 py-0.5 rounded-md sm:rounded-lg font-black font-mono">
                              Stock: ₹{acc.stockBalance}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setStep('create')}
                  className="w-full mt-1.5 sm:mt-2 py-2.5 sm:py-3.5 rounded-xl sm:rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 shadow-md transition-all cursor-pointer active:scale-[0.99]"   >
                  <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
                  <span>Create Account</span>
                </button>
              </div>
            ) : (
              /* Empty State */
              <div className="flex flex-col items-center justify-center my-auto py-8 sm:py-10 px-4 text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-50 dark:bg-[#1F3D2A] border border-emerald-200/80 dark:border-[#26382E] flex items-center justify-center mb-3 sm:mb-4 shadow-inner">
                  <Briefcase className="w-7 h-7 sm:w-9 sm:h-9 text-emerald-600 dark:text-[#22C55E] stroke-[1.75]" />
                </div>

                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-[#F8FAFC] tracking-tight mb-1.5 sm:mb-2">
                  Start your portfolio
                </h3>

                <p className="text-slate-500 dark:text-[#94A3B8] text-[10px] sm:text-xs leading-relaxed max-w-xs font-semibold mb-5 sm:mb-6">
                  Create an account to organize trades, track balances, and monitor performance across segments.
                </p>

                <button
                  type="button"
                  onClick={() => setStep('create')}
                  className="w-full max-w-xs py-2.5 sm:py-3.5 px-5 sm:px-6 rounded-xl sm:rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 shadow-md transition-all cursor-pointer active:scale-[0.99]"
                >
                  <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
                  <span>Create Account</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: SET INITIAL BALANCES FORM                                         */}
        {/* ========================================================================= */}
        {step === 'create' && (
          <div className="flex flex-col h-full p-3.5 sm:p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-3 sm:mb-5 pb-2 sm:pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 sm:gap-3">
                {accounts && accounts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep('accounts')}
                    className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200/70 flex items-center justify-center text-slate-700 transition-all cursor-pointer shrink-0"
                    title="Back to accounts list"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 sm:w-5 sm:h-5 stroke-[2.5]" />
                  </button>
                )}
                <div>
                  <h2 className="text-sm sm:text-xl font-extrabold text-slate-900 tracking-tight">Add Trading Account</h2>
                  <p className="text-[9.5px] sm:text-xs text-slate-500 font-medium">Set initial balances for market segments</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-slate-200/80 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                title="Close"
              >
                <X className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(handleSaveBalances)} className="flex flex-col gap-2.5 sm:gap-4 overflow-y-auto pr-1">
              
              {/* Account Name * */}
              <div className="flex flex-col gap-0.5 sm:gap-1.5">
                <label className="text-[9.5px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Account Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-2 sm:left-3 z-10 w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-xl bg-emerald-50 dark:bg-[#151F1A] border border-emerald-200/60 dark:border-[#26382E] flex items-center justify-center text-emerald-600 dark:text-[#22C55E] pointer-events-none">
                    <User className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter account name (e.g. Zerodha, Angel One)"
                    {...register('accountName', { required: 'Account name is required' })}
                    className="w-full bg-slate-50 dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] rounded-xl sm:rounded-2xl py-2 sm:py-3 pl-9 sm:pl-14 pr-3 sm:pr-4 text-[11px] sm:text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-[#94A3B8] placeholder:text-[11px] sm:placeholder:text-sm focus:bg-white dark:focus:bg-[#101814] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>
                {errors.accountName && (
                  <span className="text-[9.5px] sm:text-xs font-bold text-rose-500">{errors.accountName.message}</span>
                )}
              </div>

              {/* Forex */}
              <div className="flex flex-col gap-0.5 sm:gap-1.5">
                <label className="text-[9.5px] sm:text-xs font-bold text-slate-700 dark:text-[#94A3B8] uppercase tracking-wider">
                  Forex Initial Balance
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-2 sm:left-3 z-10 w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-xl bg-blue-50 dark:bg-[#151F1A] border border-blue-200/60 dark:border-[#26382E] flex items-center justify-center text-blue-600 dark:text-blue-400 pointer-events-none">
                    <Globe className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                  <input
                    type="number"
                    step="any"
                    placeholder="Forex Balance ($)"
                    {...register('forexBalance')}
                    className="w-full bg-slate-50 dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] rounded-xl sm:rounded-2xl py-2 sm:py-3 pl-9 sm:pl-14 pr-3 sm:pr-4 text-[11px] sm:text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-[#94A3B8] placeholder:text-[11px] sm:placeholder:text-sm focus:bg-white dark:focus:bg-[#101814] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono transition-all"
                  />
                </div>
                <div className="flex items-center gap-1 text-[9px] sm:text-[11px] font-medium text-slate-500 dark:text-[#94A3B8] ml-0.5">
                  <Info className="w-3 h-3 text-blue-500 shrink-0" />
                  <span>Note: Enter amount in USD ($)</span>
                </div>
              </div>

              {/* Crypto */}
              <div className="flex flex-col gap-0.5 sm:gap-1.5">
                <label className="text-[9.5px] sm:text-xs font-bold text-slate-700 dark:text-[#94A3B8] uppercase tracking-wider">
                  Crypto Initial Balance
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-2 sm:left-3 z-10 w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-xl bg-purple-50 dark:bg-[#151F1A] border border-purple-200/60 dark:border-[#26382E] flex items-center justify-center text-purple-600 dark:text-purple-400 pointer-events-none">
                    <Coins className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                  <input
                    type="number"
                    step="any"
                    placeholder="Crypto Balance ($)"
                    {...register('cryptoBalance')}
                    className="w-full bg-slate-50 dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] rounded-xl sm:rounded-2xl py-2 sm:py-3 pl-9 sm:pl-14 pr-3 sm:pr-4 text-[11px] sm:text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-[#94A3B8] placeholder:text-[11px] sm:placeholder:text-sm focus:bg-white dark:focus:bg-[#101814] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono transition-all"
                  />
                </div>
                <div className="flex items-center gap-1 text-[9px] sm:text-[11px] font-medium text-slate-500 dark:text-[#94A3B8] ml-0.5">
                  <Info className="w-3 h-3 text-purple-500 shrink-0" />
                  <span>Note: Enter amount in USD ($)</span>
                </div>
              </div>

              {/* Stock/F&O */}
              <div className="flex flex-col gap-0.5 sm:gap-1.5">
                <label className="text-[9.5px] sm:text-xs font-bold text-slate-700 dark:text-[#94A3B8] uppercase tracking-wider">
                  Stock / F&O Initial Balance
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-2 sm:left-3 z-10 w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-xl bg-amber-50 dark:bg-[#151F1A] border border-amber-200/60 dark:border-[#26382E] flex items-center justify-center text-amber-700 dark:text-amber-400 pointer-events-none">
                    <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                  <input
                    type="number"
                    step="any"
                    placeholder="Stock/F&O Balance (₹)"
                    {...register('stockBalance')}
                    className="w-full bg-slate-50 dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] rounded-xl sm:rounded-2xl py-2 sm:py-3 pl-9 sm:pl-14 pr-3 sm:pr-4 text-[11px] sm:text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-[#94A3B8] placeholder:text-[11px] sm:placeholder:text-sm focus:bg-white dark:focus:bg-[#101814] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono transition-all"
                  />
                </div>
              </div>

              {/* Remark */}
              <div className="flex flex-col gap-0.5 sm:gap-1.5">
                <label className="text-[9.5px] sm:text-xs font-bold text-slate-700 dark:text-[#94A3B8] uppercase tracking-wider">
                  Remark (Optional)
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-2 sm:left-3 z-10 w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-xl bg-slate-200/70 dark:bg-[#151F1A] border border-slate-300/60 dark:border-[#26382E] flex items-center justify-center text-slate-600 dark:text-[#94A3B8] pointer-events-none">
                    <SquarePen className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter remark or note"
                    {...register('remark')}
                    className="w-full bg-slate-50 dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E] rounded-xl sm:rounded-2xl py-2 sm:py-3 pl-9 sm:pl-14 pr-3 sm:pr-4 text-[11px] sm:text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-[#94A3B8] placeholder:text-[11px] sm:placeholder:text-sm focus:bg-white dark:focus:bg-[#101814] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>
              </div>

              {/* Save Balances Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-1 sm:mt-2 py-2 sm:py-3.5 px-4 sm:px-6 rounded-xl sm:rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 active:scale-[0.99]"
              >
                <Check className="w-3.5 h-3.5 sm:w-5 sm:h-5 stroke-[2.5]" />
                <span>Save Balances</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalJSX, document.body);
};

export default CreateAccountModal;
