import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Crown,
  Sparkles,
  CheckCircle2,
  Clock,
  Zap,
  ShieldCheck,
  ArrowLeft,
  Calendar,
  Gift,
  Mail,
  HelpCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

const SubscriptionPage = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Subscription calculation
  const createdAt = user?.createdAt ? new Date(user.createdAt) : new Date();
  const expiresAt = user?.subscriptionExpiresAt
    ? new Date(user.subscriptionExpiresAt)
    : new Date(createdAt.getTime() + 365 * 24 * 60 * 60 * 1000);

  const daysLeft = Math.max(0, Math.ceil((expiresAt - new Date()) / (1000 * 60 * 60 * 24)));
  const isLifetime = user?.subscriptionStatus === 'lifetime';
  const isExpired = daysLeft <= 0 || user?.subscriptionStatus === 'expired';

  const handleRequestExtension = () => {
    toast.success('Subscription extension request sent to Administrator!');
  };

  return (
    <div className="flex flex-col gap-3.5 sm:gap-6 max-w-6xl mx-auto w-full font-sans antialiased pb-24 sm:pb-20 px-2 sm:px-6 pt-1 sm:pt-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2.5 pb-2.5 sm:pb-4 border-b border-slate-200 dark:border-[#1F3A2E]">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-1.5 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-[#0D1B15] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] flex items-center justify-center transition-all cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-700 dark:text-slate-200" />
          </button>
          <div className="flex flex-col min-w-0">
            <h1 className="text-base sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5 sm:gap-2 truncate">
              <Crown className="w-4 h-4 sm:w-7 sm:h-7 text-amber-500 shrink-0" />
              <span className="truncate">Subscription & Plan</span>
            </h1>
            <p className="text-[10px] sm:text-sm text-slate-500 dark:text-slate-400 truncate">
              Manage your trader plan, view free trial, or upgrade to Pro.
            </p>
          </div>
        </div>
      </div>

      {/* Current Active Plan Overview Banner */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-slate-900 via-[#0D1B15] to-emerald-950 text-white p-4 sm:p-8 border border-emerald-900/50 shadow-xl">
        <div className="absolute -right-10 -bottom-10 w-48 sm:w-60 h-48 sm:h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 relative z-10">
          <div className="flex flex-col gap-2 sm:gap-3 min-w-0">
            <div className="flex items-center gap-1.5">
              {isLifetime ? (
                <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[9.5px] sm:text-xs font-black uppercase tracking-wider flex items-center gap-1">
                  <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" /> Lifetime Pro Member
                </span>
              ) : isExpired ? (
                <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[9.5px] sm:text-xs font-black uppercase tracking-wider flex items-center gap-1">
                  <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-rose-400" /> Plan Expired
                </span>
              ) : (
                <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9.5px] sm:text-xs font-black uppercase tracking-wider flex items-center gap-1">
                  <Gift className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" /> 1-Year Free Trial Active
                </span>
              )}
            </div>

            <h2 className="text-lg sm:text-3xl font-black text-white tracking-tight truncate">
              {user?.subscriptionPlan || '1 Year Free Trial Pass'}
            </h2>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 text-[10px] sm:text-xs font-medium text-slate-300">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Expires: <strong className="text-white font-mono">{expiresAt.toLocaleDateString()}</strong></span>
              </span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Status: <strong className="text-white capitalize">{user?.subscriptionStatus || 'free_trial'}</strong></span>
              </span>
            </div>
          </div>

          {/* Days Progress Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl flex flex-col gap-1.5 sm:gap-2 min-w-full sm:min-w-[240px]">
            <div className="flex items-center justify-between text-[11px] sm:text-xs font-extrabold text-slate-200">
              <span>Access Remaining</span>
              <span className="font-mono text-emerald-400">{isLifetime ? 'UNLIMITED' : `${daysLeft} Days`}</span>
            </div>

            {!isLifetime && (
              <div className="w-full bg-black/40 h-2 sm:h-2.5 rounded-full overflow-hidden p-0.5 border border-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    daysLeft > 60
                      ? 'bg-emerald-500'
                      : daysLeft > 15
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(5, (daysLeft / 365) * 100))}%` }}
                ></div>
              </div>
            )}

            <p className="text-[10px] sm:text-[11px] text-slate-300 font-medium leading-tight">
              {isLifetime
                ? 'Enjoy permanent unlimited access to all platform features.'
                : isExpired
                ? 'Your 1-year free trial has ended. Upgrade to continue logging trades.'
                : `You have ${daysLeft} days remaining in your 1-year free trial.`}
            </p>
          </div>
        </div>
      </div>

      {/* Subscription Pricing Grid */}
      <div className="flex flex-col gap-3 sm:gap-4 mt-2 sm:mt-4">
        <div className="text-center flex flex-col gap-1 max-w-xl mx-auto px-1">
          <h3 className="text-base sm:text-2xl font-black text-slate-900 dark:text-white">
            Choose Your Membership Plan
          </h3>
          <p className="text-[10.5px] sm:text-sm text-slate-500 dark:text-slate-400">
            All new users receive 1 full year of free access. Upgrade anytime for lifetime privileges.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-6 pt-2 sm:pt-4">
          {/* Plan 1: 1 Year Free Trial */}
          <div className="bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md flex flex-col justify-between relative hover:border-emerald-500/50 transition-all">
            <div className="flex flex-col gap-3 sm:gap-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 text-[10px] sm:text-xs font-black uppercase">
                  Free Starter
                </span>
                <Gift className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
              </div>

              <div>
                <h4 className="text-base sm:text-xl font-black text-slate-900 dark:text-white">1-Year Free Trial</h4>
                <div className="flex items-baseline gap-1 mt-1 sm:mt-2">
                  <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 dark:text-white">₹0</span>
                  <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">/ 365 Days</span>
                </div>
              </div>

              <ul className="flex flex-col gap-2 pt-3 sm:pt-4 border-t border-slate-100 dark:border-[#1F3A2E] text-[11px] sm:text-xs font-medium text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                  <span>Full Trade Journaling & P&L Log</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                  <span>Interactive Analytics & Charts</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                  <span>Behavioral Bias Intelligence</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                  <span>P&L Heatmap Calendar</span>
                </li>
              </ul>
            </div>

            <button
              disabled={user?.subscriptionStatus === 'free_trial' || !user?.subscriptionStatus}
              onClick={handleRequestExtension}
              className={`w-full mt-4 sm:mt-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl font-black text-[11px] sm:text-xs transition-all ${
                !user?.subscriptionStatus || user?.subscriptionStatus === 'free_trial'
                  ? 'bg-slate-100 dark:bg-[#12231C] text-slate-400 dark:text-slate-500 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md cursor-pointer'
              }`}
            >
              {!user?.subscriptionStatus || user?.subscriptionStatus === 'free_trial' ? 'Current Plan' : 'Select Free Plan'}
            </button>
          </div>

          {/* Plan 2: Annual Pro Pass (Featured) */}
          <div className="bg-gradient-to-b from-emerald-50/60 to-white dark:from-[#0D1B15] dark:to-[#07120D] border-2 border-emerald-500 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl flex flex-col justify-between relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 sm:px-4 sm:py-1 rounded-full bg-emerald-500 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-md flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Most Popular
            </div>

            <div className="flex flex-col gap-3 sm:gap-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] sm:text-xs font-black uppercase">
                  Annual Pro
                </span>
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500" />
              </div>

              <div>
                <h4 className="text-base sm:text-xl font-black text-slate-900 dark:text-white">Annual Pro Pass</h4>
                <div className="flex items-baseline gap-1 mt-1 sm:mt-2">
                  <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 dark:text-white">₹1,999</span>
                  <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">/ Year</span>
                </div>
              </div>

              <ul className="flex flex-col gap-2 pt-3 sm:pt-4 border-t border-slate-200/80 dark:border-[#1F3A2E] text-[11px] sm:text-xs font-medium text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                  <span>Includes all Free Starter Features</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                  <span>Unlimited Stock, F&O, Forex & Crypto Trades</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                  <span>Priority Admin Support & Custom Reports</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                  <span>Multi-account Data Export & Backup</span>
                </li>
              </ul>
            </div>

            <button
              onClick={handleRequestExtension}
              className="w-full mt-4 sm:mt-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-[11px] sm:text-xs transition-all shadow-md shadow-emerald-500/20 active:scale-95 cursor-pointer"
            >
              {user?.subscriptionStatus === 'active' ? 'Current Plan' : 'Renew / Upgrade Pro'}
            </button>
          </div>

          {/* Plan 3: Lifetime VIP Pass */}
          <div className="bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md flex flex-col justify-between relative hover:border-amber-500/50 transition-all">
            <div className="flex flex-col gap-3 sm:gap-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] sm:text-xs font-black uppercase">
                  VIP Membership
                </span>
                <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
              </div>

              <div>
                <h4 className="text-base sm:text-xl font-black text-slate-900 dark:text-white">Lifetime VIP Pass</h4>
                <div className="flex items-baseline gap-1 mt-1 sm:mt-2">
                  <span className="text-2xl sm:text-3xl font-black font-mono text-slate-900 dark:text-white">₹4,999</span>
                  <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">/ One-time</span>
                </div>
              </div>

              <ul className="flex flex-col gap-2 pt-3 sm:pt-4 border-t border-slate-100 dark:border-[#1F3A2E] text-[11px] sm:text-xs font-medium text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
                  <span>Permanent Lifetime Access (No Expiry)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
                  <span>All Future AI Insights & Updates</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
                  <span>VIP Badge & VIP Community Lounge Access</span>
                </li>
              </ul>
            </div>

            <button
              disabled={isLifetime}
              onClick={handleRequestExtension}
              className={`w-full mt-4 sm:mt-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl font-black text-[11px] sm:text-xs transition-all ${
                isLifetime
                  ? 'bg-amber-500/20 text-amber-500 cursor-not-allowed'
                  : 'bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-500/20 active:scale-95 cursor-pointer'
              }`}
            >
              {isLifetime ? 'Current VIP Plan' : 'Get Lifetime Access'}
            </button>
          </div>
        </div>
      </div>

      {/* Support Banner */}
      <div className="bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] rounded-xl sm:rounded-2xl p-3.5 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mt-4 sm:mt-6">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <HelpCircle className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-500 shrink-0" />
          <div className="flex flex-col min-w-0">
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">Need custom plan extensions or help?</h4>
            <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 leading-normal">Our administrative support team can extend your trial or update your account manually.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRequestExtension}
          className="w-full sm:w-auto py-2 px-3 sm:py-2.5 sm:px-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] sm:text-xs font-black rounded-lg sm:rounded-xl hover:opacity-90 transition-opacity shrink-0 cursor-pointer text-center"
        >
          Contact Administrator
        </button>
      </div>
    </div>
  );
};

export default SubscriptionPage;
