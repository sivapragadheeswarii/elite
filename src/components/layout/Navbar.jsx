import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Plus, User, Building2, ChevronDown, Check, ShieldCheck, Bell, Menu, Crown, X, Compass } from 'lucide-react';
import { setSelectedAccount } from '../../redux/slices/accountSlice';
import CreateAccountModal from '../account/CreateAccountModal';

const Navbar = ({ onToggleMobileSidebar }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { accounts, selectedAccount } = useSelector((state) => state.account);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const currentAccObj = accounts.find((a) => a._id === selectedAccount);
  const displayLabel = selectedAccount === 'All' ? 'All Accounts' : (currentAccObj ? currentAccObj.accountName : 'Select Account');

  // Dynamic Greeting based on time
  const currentHour = new Date().getHours();
  let greeting = 'Good morning';
  if (currentHour >= 12 && currentHour < 17) {
    greeting = 'Good afternoon';
  } else if (currentHour >= 17) {
    greeting = 'Good evening';
  }

  // Calculate Subscription Status & Days Remaining (1 Year Free Trial)
  const getSubBadge = () => {
    if (!user || user.role === 'admin') return null;

    const createdAt = user.createdAt ? new Date(user.createdAt) : new Date();
    const expiresAt = user.subscriptionExpiresAt
      ? new Date(user.subscriptionExpiresAt)
      : new Date(createdAt.getTime() + 365 * 24 * 60 * 60 * 1000);

    const now = new Date();
    const diffTime = expiresAt - now;
    const daysLeft = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    if (user.subscriptionStatus === 'lifetime') {
      return {
        text: '👑 Lifetime Pro',
        color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
        isExpired: false,
      };
    }

    if (user.subscriptionStatus === 'active') {
      return {
        text: `⭐ Premium (${daysLeft}d)`,
        color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
        isExpired: false,
      };
    }

    if (daysLeft <= 0 || user.subscriptionStatus === 'expired') {
      return {
        text: '⚠️ Plan Expired',
        color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 animate-pulse',
        isExpired: true,
      };
    }

    return {
      text: `🎁 Free Trial (${daysLeft}d left)`,
      color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      isExpired: false,
    };
  };

  const subBadge = getSubBadge();

  return (
    <header className="h-16 px-4 md:px-6 border-b backdrop-blur-md sticky top-0 z-20 flex items-center justify-between shadow-2xs transition-colors duration-300 bg-white/95 border-[#E2E8F0] dark:bg-[#07110D]/95 dark:border-[#1F3A2E] text-[#0F172A] dark:text-[#F8FAFC]">
      {/* Left Area: Mobile Hamburger + Profile Avatar + Mobile Greeting / Desktop Workspace */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        {/* Mobile Hamburger Drawer Button */}
        {onToggleMobileSidebar && (
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#12231C] transition-colors cursor-pointer shrink-0"
            aria-label="Open Sidebar Menu"
          >
            <Menu className="w-5 h-5 stroke-[2.5]" />
          </button>
        )}
        {/* Profile Avatar (Mobile Left Corner) */}
        <Link to="/profile" className="flex sm:hidden items-center shrink-0">
          <div className="w-9 h-9 rounded-2xl bg-emerald-500 p-0.5 shadow-2xs">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name || 'User'}
                className="w-full h-full rounded-[14px] object-cover bg-white"
              />
            ) : (
              <div className="w-full h-full rounded-[14px] bg-emerald-600 dark:bg-[#12231C] text-white dark:text-[#10B981] font-bold text-xs flex items-center justify-center uppercase">
                {user?.name ? user.name.charAt(0) : <User className="w-4 h-4" />}
              </div>
            )}
          </div>
        </Link>

        {/* Mobile-Only Time-Based Greeting Stacked */}
        <div className="flex sm:hidden flex-col justify-center min-w-0 leading-none">
          <span className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8] tracking-tight truncate max-w-[140px]">
            {greeting} 👋
          </span>
          <span className="text-xs font-black text-emerald-600 dark:text-[#10B981] tracking-tight truncate max-w-[140px] mt-0.5">
            {user?.name?.split(' ')[0] || 'Trader'}
          </span>
        </div>

        {/* Workspace Label (Desktop Only) */}
        <span className="hidden sm:inline-block text-xs font-bold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wider">
          Workspace
        </span>
      </div>

      {/* Right Area: Actions, Account Switcher & Profile Avatar */}
      <div className="flex items-center gap-1.5 sm:gap-3.5 shrink-0">
        {/* Global Account Switcher (Only for regular traders) */}
        {user?.role !== 'admin' && (
          <div ref={dropdownRef} className="relative shrink-0">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="p-1.5 sm:px-2.5 sm:py-1.5 bg-slate-100 dark:bg-[#12231C] hover:bg-slate-200/80 dark:hover:bg-[#172D24] rounded-xl text-[10px] sm:text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC] transition-colors border border-[#E2E8F0] dark:border-[#1F3A2E] cursor-pointer flex items-center gap-1.5"
              title={`Account: ${displayLabel}`}
              aria-label="Select Account"
            >
              <Building2 className="w-4 h-4 text-emerald-600 dark:text-[#10B981] shrink-0" />
              <span className="hidden sm:inline truncate max-w-[120px]">{displayLabel}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8] shrink-0 hidden sm:inline transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isDropdownOpen && (
              <div className="absolute top-full right-0 mt-1.5 w-56 bg-white dark:bg-[#0D1B15] border border-[#E2E8F0] dark:border-[#1F3A2E] rounded-2xl shadow-xl overflow-hidden z-50 p-2 flex flex-col gap-1 animate-in fade-in zoom-in-95 duration-150">
                {/* Header with Close Button */}
                <div className="flex items-center justify-between px-2 py-1 mb-0.5 border-b border-slate-100 dark:border-[#1F3A2E]">
                  <span className="text-[10px] font-black text-slate-400 dark:text-[#94A3B8] uppercase tracking-wider">
                    Select Account
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen(false)}
                    className="w-5 h-5 rounded-lg bg-slate-100 dark:bg-[#12231C] hover:bg-slate-200 dark:hover:bg-[#172D24] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:text-white transition-colors cursor-pointer"
                    title="Close dropdown"
                  >
                    <X className="w-3 h-3 stroke-[2.5]" />
                  </button>
                </div>

                <button
                  onClick={() => {
                    dispatch(setSelectedAccount('All'));
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                    selectedAccount === 'All' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 font-extrabold' : 'hover:bg-slate-50 dark:hover:bg-[#12231C] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>All Accounts</span>
                  {selectedAccount === 'All' && <Check className="w-4 h-4 text-emerald-600 dark:text-[#10B981]" />}
                </button>

                <div className="h-px bg-[#E2E8F0] dark:bg-[#1F3A2E] my-0.5" />

                {accounts.map((acc) => {
                  const isSelected = selectedAccount === acc._id;
                  return (
                    <button
                      key={acc._id}
                      onClick={() => {
                        dispatch(setSelectedAccount(acc._id));
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 font-extrabold' : 'hover:bg-slate-50 dark:hover:bg-[#12231C] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex flex-col truncate">
                        <span className="truncate font-extrabold">{acc.accountName}</span>
                        <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] font-normal">{acc.brokerName || acc.accountName}</span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-emerald-600 dark:text-[#10B981] shrink-0" />}
                    </button>
                  );
                })}

                <div className="h-px bg-[#E2E8F0] dark:bg-[#1F3A2E] my-0.5" />

                <button
                  onClick={() => {
                    setIsDropdownOpen(false);
                    setIsAccountModalOpen(true);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-xs font-extrabold text-emerald-700 dark:text-[#10B981] bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5px]" />
                  <span>Add Account</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Strategy Builder & Add Trade Buttons (Only for regular traders) */}
        {user?.role !== 'admin' && (
          <div className="hidden sm:flex items-center gap-2">
            <Link
              to="/journal/strategies"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-[#12231C] hover:bg-slate-200 dark:hover:bg-[#172D24] text-slate-800 dark:text-[#F8FAFC] border border-slate-200/80 dark:border-[#1F3A2E] font-bold rounded-xl text-xs transition-all shadow-2xs"
            >
              <Compass className="w-3.5 h-3.5 text-emerald-500" />
              <span>Strategy Builder</span>
            </Link>
            <Link
              to="/journal/add"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition-all duration-200 shadow-xs"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" /> Add Trade
            </Link>
          </div>
        )}

        {/* Admin Dashboard Link for Admin Role (Desktop Only) */}
        {user?.role === 'admin' && (
          <Link
            to="/admin/dashboard"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-extrabold rounded-xl text-xs hover:bg-emerald-500/20 transition-colors border border-emerald-500/20 shrink-0"
            title="Admin Control Panel"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Admin Control Panel</span>
          </Link>
        )}

        {/* Subscription Icon Button (Traders only) */}
        {subBadge && (
          <Link
            to="/subscription"
            className="p-1.5 sm:p-2 rounded-xl bg-slate-100 dark:bg-[#12231C] text-slate-700 dark:text-[#94A3B8] border border-[#E2E8F0] dark:border-[#1F3A2E] hover:bg-slate-200 dark:hover:bg-[#172D24] transition-all cursor-pointer relative group shrink-0"
            title={`Subscription: ${subBadge.text}`}
            aria-label="Subscription & Pricing Plans"
          >
            <Crown className="w-4 h-4 text-amber-500 fill-amber-500/20 group-hover:scale-110 transition-transform" />
            {subBadge.isExpired && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#0D1B15] animate-pulse" />
            )}
          </Link>
        )}

        {/* Notification Bell Icon */}
        <Link
          to={user?.role === 'admin' ? '/admin/notifications' : '/notifications'}
          className="p-1.5 sm:p-2 rounded-xl bg-slate-100 dark:bg-[#12231C] text-slate-700 dark:text-[#94A3B8] border border-[#E2E8F0] dark:border-[#1F3A2E] hover:bg-slate-200 dark:hover:bg-[#172D24] transition-all cursor-pointer relative group shrink-0"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4 text-slate-700 dark:text-[#94A3B8] group-hover:text-emerald-600 dark:group-hover:text-[#10B981] transition-colors" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0D1B15] animate-pulse" />
        </Link>

        {/* Profile Avatar (Desktop Only Right Side) */}
        <Link to="/profile" className="hidden sm:flex items-center gap-2 hover:opacity-85 transition-opacity">
          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#12231C] border border-[#E2E8F0] dark:border-[#1F3A2E] text-[#0F172A] dark:text-[#F8FAFC] flex items-center justify-center font-extrabold text-xs uppercase">
            {user?.name ? user.name.charAt(0) : <User className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8]" />}
          </div>
          <span className="hidden md:inline-block text-xs font-black text-[#0F172A] dark:text-[#F8FAFC]">
            {user?.name || 'Trader'}
          </span>
        </Link>
      </div>

      {/* Modal for adding account */}
      <CreateAccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        initialStep="create"
        onAccountCreated={(newAcc) => {
          if (newAcc && newAcc._id) {
            dispatch(setSelectedAccount(newAcc._id));
          }
        }}
      />
    </header>
  );
};

export default Navbar;
