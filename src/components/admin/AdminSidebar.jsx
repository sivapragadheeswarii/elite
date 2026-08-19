import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  TrendingUp,
  History,
  BarChart3,
  PieChart,
  DollarSign,
  Activity,
  Bell,
  BellRing,
  Send,
  User,
  Key,
  LogOut,
  ChevronDown,
  ShieldCheck,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  GraduationCap,
  ListChecks,
} from 'lucide-react';
import { logoutUser } from '../../redux/slices/authSlice';

const AdminSidebar = ({ isMobileOpen, onCloseMobile, isCompact, onToggleCompact }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Submenu accordion toggle state
  const [openMenus, setOpenMenus] = useState({
    userManagement: false,
    tradeManagement: false,
    reportsAnalytics: false,
    notifications: false,
  });

  // Auto-expand relevant submenu based on active route
  useEffect(() => {
    const path = location.pathname;
    setOpenMenus((prev) => ({
      ...prev,
      userManagement: prev.userManagement || path.startsWith('/admin/users'),
      tradeManagement: prev.tradeManagement || path.startsWith('/admin/trades'),
      reportsAnalytics: prev.reportsAnalytics || path.startsWith('/admin/reports'),
      notifications: prev.notifications || path.startsWith('/admin/notifications'),
    }));
  }, [location.pathname]);

  const toggleSubmenu = (menuKey) => {
    setOpenMenus((prev) => ({
      ...prev,
      [menuKey]: !prev[menuKey],
    }));
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/login');
  };

  const menuStructure = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      path: '/admin/dashboard',
      isExpandable: false,
    },
    {
      id: 'strategyManagement',
      label: 'Strategy Management',
      icon: ListChecks,
      path: '/admin/strategies',
      isExpandable: false,
    },
    {
      id: 'userManagement',
      label: 'User Management',
      icon: Users,
      isExpandable: true,
      submenus: [
        { label: 'All Users', path: '/admin/users', icon: UserCheck },
      ],
    },
    {
      id: 'tradeManagement',
      label: 'Trade Management',
      icon: TrendingUp,
      isExpandable: true,
      submenus: [
        { label: 'All Trades', path: '/admin/trades', icon: History },
      ],
    },
    {
      id: 'reportsAnalytics',
      label: 'Reports & Analytics',
      icon: BarChart3,
      isExpandable: true,
      submenus: [
        { label: 'Overview', path: '/admin/reports/overview', icon: PieChart },
        { label: 'Profit & Loss', path: '/admin/reports/pnl', icon: DollarSign },
        { label: 'Trade Statistics', path: '/admin/reports/stats', icon: Activity },
      ],
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      isExpandable: true,
      submenus: [
        { label: 'All Notifications', path: '/admin/notifications', icon: BellRing },
        { label: 'Send Notification', path: '/admin/notifications/send', icon: Send },
      ],
    },
    {
      id: 'enrollment',
      label: 'Enrollment Management',
      icon: GraduationCap,
      path: '/admin/enrollment',
      isExpandable: false,
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      path: '/profile',
      isExpandable: false,
    },
    {
      id: 'changePassword',
      label: 'Change Password',
      icon: Key,
      path: '/profile/change-password',
      isExpandable: false,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full w-full select-none">
      {/* Top Header & Brand Logo */}
      <div>
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-[#1F3A2E] bg-white dark:bg-[#07120D]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 text-white shadow-md shadow-emerald-500/20 shrink-0">
              <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
            </div>
            {!isCompact && (
              <div className="flex flex-col min-w-0 truncate">
                <span className="font-extrabold text-slate-900 dark:text-white tracking-tight text-sm leading-tight truncate">
                  Admin Control
                </span>
              </div>
            )}
          </div>

          {/* Desktop Compact Toggle */}
          {onToggleCompact && !isMobileOpen && (
            <button
              onClick={onToggleCompact}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#12241C] transition-colors cursor-pointer"
              title={isCompact ? 'Expand Sidebar' : 'Collapse Sidebar'}
              aria-label="Toggle Sidebar Compact Mode"
            >
              {isCompact ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          )}

          {/* Mobile Close Drawer Button */}
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#12241C] transition-colors cursor-pointer"
              aria-label="Close Mobile Sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Main Navigation Menu */}
        <nav className="p-3 flex flex-col gap-1.5 overflow-y-auto max-h-[calc(100vh-140px)] custom-scrollbar">
          {menuStructure.map((item) => {
            const ItemIcon = item.icon;

            if (!item.isExpandable) {
              // Direct Link Navigation Item
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 font-extrabold border-l-4 border-emerald-500 dark:border-emerald-400 shadow-2xs'
                        : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-[#12241C]'
                    }`
                  }
                  title={item.label}
                >
                  <ItemIcon className="w-4.5 h-4.5 shrink-0" />
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            }

            // Expandable Parent Menu Item
            const isOpen = openMenus[item.id];
            const isAnySubmenuActive = item.submenus?.some((sub) => location.pathname === sub.path);

            return (
              <div key={item.id} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => toggleSubmenu(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    isAnySubmenuActive
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 font-extrabold'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-[#12241C]'
                  }`}
                  title={item.label}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ItemIcon className="w-4.5 h-4.5 shrink-0" />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </div>
                  {!isCompact && (
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-300 shrink-0 ${
                        isOpen ? 'transform rotate-180 text-emerald-600 dark:text-emerald-400' : ''
                      }`}
                    />
                  )}
                </button>

                {/* Submenu Accordion Container with Smooth Animation */}
                {!isCompact && (
                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      isOpen ? 'max-h-60 opacity-100 mt-1 mb-1' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <div className="pl-6 pr-1 flex flex-col gap-1 border-l-2 border-slate-200/80 dark:border-[#1F3A2E] ml-4">
                      {item.submenus.map((sub) => {
                        const SubIcon = sub.icon;
                        return (
                          <NavLink
                            key={sub.path}
                            to={sub.path}
                            onClick={onCloseMobile}
                            className={({ isActive }) =>
                              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer ${
                                isActive
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-extrabold shadow-2xs border-l-2 border-emerald-500'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-[#12241C]'
                              }`
                            }
                          >
                            <SubIcon className="w-3.5 h-3.5 shrink-0 stroke-[2]" />
                            <span className="truncate">{sub.label}</span>
                          </NavLink>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Direct Logout Action Footer */}
      <div className="p-3 border-t border-slate-200 dark:border-[#1F3A2E] bg-white dark:bg-[#07120D]">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-200 dark:hover:border-rose-900/40 transition-all duration-200 cursor-pointer"
          title="Logout"
        >
          <LogOut className="w-4.5 h-4.5 shrink-0" />
          {!isCompact && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop & Tablet Sidebar Container */}
      <aside
        className={`hidden lg:flex flex-col h-screen sticky top-0 z-30 transition-all duration-300 bg-white dark:bg-[#07120D] border-r border-slate-200 dark:border-[#1F3A2E] shadow-2xs ${
          isCompact ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Tablet / Medium Screen Compact Overlay Option */}
      <aside
        className={`hidden md:flex lg:hidden flex-col h-screen sticky top-0 z-30 transition-all duration-300 bg-white dark:bg-[#07120D] border-r border-slate-200 dark:border-[#1F3A2E] shadow-2xs ${
          isCompact ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Out Drawer Overlay */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Semi-transparent Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={onCloseMobile}
          />

          {/* Slide-out Panel */}
          <div className="relative w-72 max-w-[80vw] bg-white dark:bg-[#07120D] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-300 border-r border-slate-200 dark:border-[#1F3A2E]">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;
