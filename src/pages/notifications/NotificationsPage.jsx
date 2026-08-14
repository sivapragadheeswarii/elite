import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCircle,
  TrendingUp,
  AlertCircle,
  Info,
  CheckCheck,
  Trash2,
  Filter,
  ArrowLeft,
  Calendar,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import toast from 'react-hot-toast';

const initialNotifications = [
  {
    id: 1,
    title: 'Profit Target Reached 🎉',
    message: 'AAPL position hit your profit target of +12.4% ($1,450.00). Position closed automatically.',
    time: '10 mins ago',
    type: 'success',
    read: false,
    category: 'Trade Alert',
    link: '/journal/history',
  },
  {
    id: 2,
    title: 'Weekly Performance Summary Ready',
    message: 'Your overall win rate improved by +5.2% this week with a profit factor of 2.14.',
    time: '2 hours ago',
    type: 'info',
    read: false,
    category: 'Performance',
    link: '/dashboard',
  },
  {
    id: 3,
    title: 'Trade Tag & Setup Reminder',
    message: 'You have 2 un-tagged trades from yesterday. Tag your entry strategy setup to keep analytics accurate.',
    time: '5 hours ago',
    type: 'warning',
    read: false,
    category: 'Journal',
    link: '/journal/history',
  },
  {
    id: 4,
    title: 'Risk Management Alert ⚠️',
    message: 'Max drawdown threshold reached 4.2% on Stock/F&O segment today. Review risk settings.',
    time: 'Yesterday',
    type: 'alert',
    read: true,
    category: 'Risk',
    link: '/dashboard',
  },
  {
    id: 5,
    title: 'Broker Account Connected',
    message: 'Zerodha trading account sync completed successfully. All balance metrics updated.',
    time: '2 days ago',
    type: 'success',
    read: true,
    category: 'System',
    link: '/settings',
  },
];

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [activeFilter, setActiveFilter] = useState('All'); // All, Unread, Trade Alert, Risk, System

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success('All notifications marked as read');
  };

  const handleClearAll = () => {
    setNotifications([]);
    toast.success('All notifications cleared');
  };

  const toggleReadStatus = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const handleDelete = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    toast.success('Notification removed');
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === 'Unread') return !n.read;
    if (activeFilter === 'All') return true;
    return n.category === activeFilter;
  });

  return (
    <div className="flex flex-col gap-3.5 sm:gap-6 pb-20 md:pb-8 max-w-5xl mx-auto w-full font-sans antialiased">
      {/* Top Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 md:p-8 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <Link
            to="/home"
            className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 transition-colors shrink-0"
            title="Back to Home"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="hidden sm:flex p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20 shrink-0">
              <Bell className="w-4.5 h-4.5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h1 className="text-xs sm:text-2xl md:text-3xl font-black text-slate-900 tracking-tight truncate">
                  Notifications
                </h1>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 sm:px-3 sm:py-1 bg-emerald-500 text-white text-[9px] sm:text-xs font-black rounded-full shadow-2xs shrink-0">
                    {unreadCount} New
                  </span>
                )}
              </div>
              <p className="hidden sm:block text-xs sm:text-sm text-slate-500 font-semibold truncate mt-0.5">
                Stay updated with trading targets, risk warnings, and system logs
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="flex-1 sm:flex-none py-2 px-3 sm:py-2.5 sm:px-4 rounded-xl sm:rounded-2xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-extrabold text-[11px] sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 text-emerald-600 shrink-0" />
              <span>Mark read</span>
            </button>
          )}

          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              className="flex-1 sm:flex-none py-2 px-3 sm:py-2.5 sm:px-4 rounded-xl sm:rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-extrabold text-[11px] sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 text-rose-500 shrink-0" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 no-scrollbar">
        {['All', 'Unread', 'Trade Alert', 'Performance', 'Risk', 'System'].map((cat) => {
          const isActive = activeFilter === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveFilter(cat)}
              className={`px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl text-[11px] sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                  : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Notifications Main List */}
      <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-3 sm:p-6 shadow-2xs flex flex-col gap-3 sm:gap-4">
        {filteredNotifications.length === 0 ? (
          <div className="py-12 sm:py-16 text-center text-slate-400 flex flex-col items-center gap-2 sm:gap-3">
            <div className="p-3 sm:p-4 rounded-full bg-slate-50 border border-slate-100">
              <Bell className="w-8 h-8 sm:w-10 sm:h-10 text-slate-300" />
            </div>
            <h3 className="text-sm sm:text-lg font-black text-slate-800">No Notifications</h3>
            <p className="text-[11px] sm:text-sm text-slate-500 font-medium">
              You're all caught up! No recent alerts found for "{activeFilter}".
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 sm:gap-3.5">
            {filteredNotifications.map((notif) => {
              return (
                <div
                  key={notif.id}
                  className={`p-3 sm:p-5 rounded-xl sm:rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 group ${
                    notif.read
                      ? 'bg-slate-50/50 border-slate-200/60 opacity-80'
                      : 'bg-white border-emerald-200/90 shadow-2xs hover:border-emerald-300'
                  }`}
                >
                  {/* Left Content Area */}
                  <div className="flex items-start gap-2.5 sm:gap-4 flex-1 min-w-0">
                    {/* Notification Type Icon */}
                    <div className="mt-0.5 shrink-0">
                      {notif.type === 'success' ? (
                        <div className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                          <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                      ) : notif.type === 'info' ? (
                        <div className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
                          <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                      ) : notif.type === 'warning' ? (
                        <div className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-amber-50 text-amber-600 border border-amber-100">
                          <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                      ) : (
                        <div className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-rose-50 text-rose-600 border border-rose-100">
                          <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                      )}
                    </div>

                    {/* Text Details */}
                    <div className="flex flex-col gap-0.5 sm:gap-1 flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                        <h4 className="text-xs sm:text-base font-black text-slate-900 truncate max-w-[200px] sm:max-w-none">{notif.title}</h4>
                        {!notif.read && (
                          <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-500 ring-2 sm:ring-4 ring-emerald-100 shrink-0" />
                        )}
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[9.5px] sm:text-[11px] font-extrabold rounded-md sm:rounded-lg shrink-0">
                          {notif.category}
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-sm text-slate-600 font-semibold leading-relaxed">
                        {notif.message}
                      </p>
                      <span className="text-[9.5px] sm:text-xs text-slate-400 font-bold mt-0.5 block">{notif.time}</span>
                    </div>
                  </div>

                  {/* Right Action Links */}
                  <div className="flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                    {notif.link && (
                      <Link
                        to={notif.link}
                        className="px-3 py-1.5 sm:px-3.5 sm:py-2 bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-extrabold text-[11px] sm:text-sm rounded-lg sm:rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-500" />
                      </Link>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleReadStatus(notif.id)}
                        className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                        title={notif.read ? 'Mark as unread' : 'Mark as read'}
                      >
                        <CheckCircle className={`w-4 h-4 sm:w-4.5 sm:h-4.5 ${notif.read ? 'text-emerald-500' : 'text-slate-300'}`} />
                      </button>

                      <button
                        onClick={() => handleDelete(notif.id)}
                        className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete notification"
                      >
                        <Trash2 className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
