import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, User } from 'lucide-react';

const DashboardHeader = ({ user }) => {
  // Dynamic Greeting based on time
  const currentHour = new Date().getHours();
  let greeting = 'Good morning';
  if (currentHour >= 12 && currentHour < 17) {
    greeting = 'Good afternoon';
  } else if (currentHour >= 17) {
    greeting = 'Good evening';
  }

  return (
    <div className="hidden sm:flex relative bg-white dark:bg-[#0D1B15] border border-[#E2E8F0] dark:border-[#1F3A2E] rounded-3xl p-4 sm:p-6 md:p-7 shadow-2xs items-center justify-between gap-3 transition-colors duration-200">
      {/* User Greeting & Profile Avatar */}
      <div className="flex items-center gap-3.5 min-w-0">
        {/* Profile Avatar */}
        <Link to="/profile" className="relative group shrink-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-2xl bg-emerald-500 p-0.5 shadow-md shadow-emerald-500/10 group-hover:scale-105 transition-transform duration-200">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name || 'User'}
                className="w-full h-full rounded-[14px] object-cover bg-white"
              />
            ) : (
              <div className="w-full h-full rounded-[14px] bg-emerald-600 dark:bg-[#12231C] text-white dark:text-[#10B981] font-bold text-lg sm:text-xl flex items-center justify-center uppercase">
                {user?.name ? user.name.charAt(0) : <User className="w-6 h-6" />}
              </div>
            )}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-emerald-500 border-2 border-white dark:border-[#0D1B15] rounded-full" title="Online" />
        </Link>

        {/* Greeting Text */}
        <div className="flex flex-col min-w-0">
          <h1 className="text-lg sm:text-2xl md:text-3xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight truncate">
            {greeting}, <span className="text-emerald-600 dark:text-[#10B981] font-black">{user?.name?.split(' ')[0] || 'Trader'}</span> 👋
          </h1>
          <p className="text-[11px] sm:text-xs md:text-sm text-[#64748B] dark:text-[#94A3B8] font-semibold truncate mt-0.5">
            Welcome back to your workspace
          </p>
        </div>
      </div>

      {/* Header Actions: Notification Bell */}
      <div className="flex items-center gap-2 shrink-0">
        <Link
          to="/notifications"
          className="p-2.5 sm:p-3 rounded-2xl bg-slate-50 dark:bg-[#12231C] text-[#64748B] dark:text-[#94A3B8] border border-[#E2E8F0] dark:border-[#1F3A2E] hover:bg-slate-100 dark:hover:bg-[#172D24] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-all cursor-pointer relative group"
          title="Notifications Center"
          aria-label="Notifications Center"
        >
          <Bell className="w-5 h-5 sm:w-5.5 sm:h-5.5 text-[#64748B] dark:text-[#94A3B8] group-hover:text-emerald-600 dark:group-hover:text-[#10B981] transition-colors" />
          <span className="absolute top-2 right-2 w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0D1B15] animate-pulse" />
        </Link>
      </div>
    </div>
  );
};

export default DashboardHeader;
