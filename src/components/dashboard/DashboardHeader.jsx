import React from 'react';
import { Link } from 'react-router-dom';
import { User } from 'lucide-react';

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
    <div className="hidden sm:flex items-center justify-between py-1 sm:py-2 gap-3 transition-colors duration-200">
      {/* User Greeting & Profile Avatar */}
      <div className="flex items-center gap-3.5 min-w-0">
        {/* Profile Avatar */}
        <Link to="/profile" className="relative group shrink-0">
          <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-emerald-500 p-0.5 shadow-md shadow-emerald-500/10 group-hover:scale-105 transition-transform duration-200">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name || 'User'}
                className="w-full h-full rounded-[14px] object-cover bg-white"
              />
            ) : (
              <div className="w-full h-full rounded-[14px] bg-emerald-600 dark:bg-[#12231C] text-white dark:text-[#10B981] font-bold text-base sm:text-lg flex items-center justify-center uppercase">
                {user?.name ? user.name.charAt(0) : <User className="w-5 h-5" />}
              </div>
            )}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-[#07110D] rounded-full" title="Online" />
        </Link>

        {/* Greeting Text */}
        <div className="flex flex-col min-w-0">
          <h1 className="text-lg sm:text-2xl md:text-3xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight truncate">
            {greeting}, <span className="text-emerald-600 dark:text-[#10B981] font-black">{user?.name?.split(' ')[0] || 'Trader'}</span> 👋
          </h1>
          <p className="text-[11px] sm:text-xs text-[#64748B] dark:text-[#94A3B8] font-semibold truncate mt-0.5">
            Welcome back to your workspace
          </p>
        </div>
      </div>
    </div>
  );
};

export default DashboardHeader;
