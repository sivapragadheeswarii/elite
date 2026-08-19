import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';

const AuthLayout = () => {
  return (
    <div className="min-h-screen w-full bg-[#F8FAF9] dark:bg-[#07110D] text-[#0F172A] dark:text-[#F8FAFC] flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden transition-colors duration-300 font-sans">
      {/* Background Subtle Glowing Accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

      {/* Brand Header */}
      <Link to="/" className="flex items-center gap-3 mb-6 select-none group">
        <div className="p-2.5 rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 group-hover:scale-105 transition-transform">
          <TrendingUp className="w-6 h-6 font-bold stroke-[2.5]" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
            EPTS <span className="text-emerald-600 dark:text-[#10B981] text-xs font-bold">SYSTEM</span>
          </h1>
          <p className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">
            Elite Performance Tracking System
          </p>
        </div>
      </Link>

      {/* Auth Content Card Outlet Container */}
      <div className="w-full max-w-xl bg-white dark:bg-[#0D1B15] border border-slate-200/90 dark:border-[#1F3A2E] rounded-3xl p-6 sm:p-10 shadow-2xl shadow-slate-200/50 dark:shadow-none backdrop-blur-xl z-10 transition-all duration-300">
        <Outlet />
      </div>

      <footer className="mt-8 text-xs font-semibold text-slate-400 dark:text-slate-500">
        &copy; {new Date().getFullYear()} Elite Performance Tracking System - EPTS. All rights reserved.
      </footer>
    </div>
  );
};

export default AuthLayout;
