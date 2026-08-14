import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BellRing,
  Send,
  ArrowLeft,
  Megaphone,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminNotificationsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isSendTab = location.pathname.includes('/send');

  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationMessage, setNotificationMessage] = useState('');
  const [targetAudience, setTargetAudience] = useState('all');
  const [sending, setSending] = useState(false);

  // System notifications list
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Welcome to System Control Center',
      message: 'Admin Dashboard and system analytics are online.',
      target: 'All Users',
      date: new Date().toLocaleDateString(),
      type: 'system',
    },
    {
      id: 2,
      title: 'Scheduled Platform Maintenance',
      message: 'Routine maintenance completed successfully.',
      target: 'All Users',
      date: new Date(Date.now() - 86400000).toLocaleDateString(),
      type: 'alert',
    },
  ]);

  const handleSendNotification = (e) => {
    e.preventDefault();
    if (!notificationTitle.trim() || !notificationMessage.trim()) {
      toast.error('Please fill in both title and message');
      return;
    }

    setSending(true);
    setTimeout(() => {
      const newNotif = {
        id: Date.now(),
        title: notificationTitle.trim(),
        message: notificationMessage.trim(),
        target: targetAudience === 'all' ? 'All Users' : 'Active Traders',
        date: new Date().toLocaleDateString(),
        type: 'custom',
      };
      setNotifications([newNotif, ...notifications]);
      toast.success('Notification broadcasted successfully!');
      setNotificationTitle('');
      setNotificationMessage('');
      setSending(false);
    }, 600);
  };

  const handleDeleteNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    toast.success('Notification deleted');
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
    toast.success('All notifications cleared');
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-6 max-w-7xl mx-auto w-full font-sans pb-16 px-1 sm:px-0">
      {/* Top Banner - Compact Responsive Row */}
      <div className="flex flex-row items-center justify-between gap-2.5 pb-3 border-b border-slate-200/80 dark:border-[#1F3A2E]">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-1.5 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-[#0D1B15] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#12231C] border border-slate-200 dark:border-[#1F3A2E] flex items-center justify-center transition-all cursor-pointer shrink-0 active:scale-95 shadow-2xs"
            title="Go Back"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-700 dark:text-slate-200" />
          </button>
          <div className="flex flex-col gap-0.5 min-w-0">
            <h1 className="text-sm sm:text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight truncate">
              {isSendTab ? 'Broadcast Notification' : 'All System Notifications'}
            </h1>
            <p className="text-[9.5px] sm:text-xs text-slate-500 dark:text-slate-400 leading-normal truncate">
              Send platform updates, announcements, or manage system feeds.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content: Form or List */}
      {isSendTab ? (
        /* Send Notification Form */
        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl max-w-2xl">
          <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-[#1F3A2E]">
            <Send className="w-4 h-4 text-emerald-500 shrink-0" />
            <h2 className="text-sm sm:text-lg font-black text-slate-900 dark:text-white tracking-tight truncate">
              Create New Notification
            </h2>
          </div>

          <form onSubmit={handleSendNotification} className="flex flex-col gap-3 sm:gap-4">
            <div>
              <label className="block text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Target Audience
              </label>
              <select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-900 dark:text-slate-200 text-xs rounded-xl px-3 py-2 font-bold focus:outline-none focus:border-emerald-500"
              >
                <option value="all">All Registered Users</option>
                <option value="active">Active Traders Only</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Notification Title
              </label>
              <input
                type="text"
                placeholder="e.g. Platform Upgrade Announcement"
                value={notificationTitle}
                onChange={(e) => setNotificationTitle(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-900 dark:text-slate-200 text-xs rounded-xl px-3 py-2 font-medium focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Message Body
              </label>
              <textarea
                rows={4}
                placeholder="Write message details for platform traders..."
                value={notificationMessage}
                onChange={(e) => setNotificationMessage(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] text-slate-900 dark:text-slate-200 text-xs rounded-xl p-3 font-medium focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="mt-1 w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition-all cursor-pointer active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{sending ? 'Broadcasting...' : 'Broadcast Notification'}</span>
            </button>
          </form>
        </div>
      ) : (
        /* All Notifications List */
        <div className="p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#07120D] border border-slate-200 dark:border-[#1F3A2E] shadow-xl flex flex-col gap-3 sm:gap-4 min-w-0">
          <div className="flex flex-row items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-[#1F3A2E] min-w-0">
            <h2 className="text-xs sm:text-base font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5 min-w-0 truncate">
              <BellRing className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="truncate">Notifications Feed ({notifications.length})</span>
            </h2>

            {notifications.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllNotifications}
                className="px-2.5 py-1 rounded-lg sm:rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 font-extrabold text-[10px] sm:text-xs flex items-center gap-1 transition-all cursor-pointer border border-rose-200 dark:border-rose-900/40 shrink-0 active:scale-95"
              >
                <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>Clear All</span>
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2.5 sm:gap-3 min-w-0">
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-[#0D1B15] border border-slate-200 dark:border-[#1F3A2E] flex flex-col gap-1.5 min-w-0"
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0 truncate flex-1">
                      <Megaphone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white truncate">{n.title}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[9.5px] sm:text-[10px] font-bold text-slate-400 dark:text-slate-500">{n.date}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteNotification(n.id)}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        title="Delete notification"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-snug">{n.message}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] sm:text-[10px] font-extrabold uppercase border border-emerald-500/20">
                      Target: {n.target}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-slate-400 flex flex-col items-center gap-2">
                <Bell className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400">No active system notifications</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminNotificationsPage;
