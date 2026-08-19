import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  LayoutDashboard,
  PlusCircle,
  History,
  Compass,
  Bell,
  User,
  TrendingUp,
  LogOut,
  X,
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../../redux/slices/authSlice';

const Sidebar = ({ isMobileOpen, onCloseMobile }) => {
  const dispatch = useDispatch();

  const navItems = [
    { label: 'Home', path: '/home', icon: Home },
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Add Trade', path: '/journal/add', icon: PlusCircle },
    { label: 'Trade History', path: '/journal/history', icon: History },
    { label: 'Strategy Builder', path: '/journal/strategies', icon: Compass },
    { label: 'Notifications', path: '/notifications', icon: Bell },
    { label: 'Profile', path: '/profile', icon: User },
  ];

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full w-full select-none">
      <div>
        {/* Brand Logo */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#1F3A2E]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
              <TrendingUp className="w-5 h-5 font-bold" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight text-base leading-none">
                EPTS <span className="text-emerald-600 dark:text-[#10B981] font-bold text-xs">v1.0</span>
              </span>
              <span className="text-[9px] font-bold tracking-wider text-[#64748B] dark:text-[#94A3B8] uppercase mt-0.5">
                Elite Performance Tracking System
              </span>
            </div>
          </div>

          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="p-4 flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all ${
                    isActive
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-extrabold border border-emerald-200/80 dark:border-emerald-800/40 shadow-2xs'
                      : 'text-[#64748B] dark:text-[#94A3B8] font-semibold hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-slate-50 dark:hover:bg-[#12231C]'
                  }`
                }
              >
                <Icon className="w-4.5 h-4.5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Logout Action Footer */}
      <div className="p-4 border-t border-[#E2E8F0] dark:border-[#1F3A2E]">
        <button
          onClick={() => dispatch(logoutUser())}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-200/60 dark:hover:border-rose-800/40 transition-all cursor-pointer"
        >
          <LogOut className="w-4.5 h-4.5" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-white dark:bg-[#0D1B15] border-r border-[#E2E8F0] dark:border-[#1F3A2E] hidden lg:flex flex-col justify-between h-screen sticky top-0 z-30 shadow-2xs">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-64 bg-white dark:bg-[#0D1B15] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-300 border-r border-[#E2E8F0] dark:border-[#1F3A2E]">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
