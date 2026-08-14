import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../../redux/slices/authSlice';
import {
  toggleEmailNotifications,
  toggleTradeReminders,
  deleteUserAccount,
} from '../../redux/slices/profileSlice';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import {
  Bell,
  Mail,
  LogOut,
  Trash2,
  Settings,
  AlertTriangle,
} from 'lucide-react';

const SettingsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { settings } = useSelector((state) => state.profile);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  const handleDeleteAccount = async () => {
    if (
      window.confirm(
        '⚠️ PERMANENT ACTION WARNING: Are you sure you want to delete your account? All your trade journal history, telemetry metrics, and profile data will be permanently wiped out!'
      )
    ) {
      const result = await dispatch(deleteUserAccount());
      if (deleteUserAccount.fulfilled.match(result)) {
        dispatch(logoutUser());
        navigate('/login');
      }
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-black text-slate-900 dark:text-[#F8FAFC] tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-emerald-600 dark:text-[#22C55E]" /> Application Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-[#94A3B8] font-medium">
          Manage system preferences, notifications, and account controls
        </p>
      </div>

      {/* 2. Notifications Settings */}
      <Card title="2. Notifications Preferences" subtitle="Alerts and trade reminders">
        <div className="flex flex-col gap-3">
          {/* Email Notifications */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-[#1A2820] text-emerald-600 dark:text-[#22C55E]">
                <Mail className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black text-slate-800 dark:text-[#F8FAFC]">Enable Email Notifications</span>
                <span className="text-xs text-slate-500 dark:text-[#94A3B8]">Receive weekly trading summary digest</span>
              </div>
            </div>

            <button
              onClick={() => dispatch(toggleEmailNotifications())}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                settings.emailNotifications ? 'bg-emerald-500 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <div className="bg-white dark:bg-[#080D0A] w-4 h-4 rounded-full shadow-md" />
            </button>
          </div>

          {/* Trade Reminders */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-[#1A2820] text-emerald-600 dark:text-[#22C55E]">
                <Bell className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black text-slate-800 dark:text-[#F8FAFC]">Enable Trade Reminders</span>
                <span className="text-xs text-slate-500 dark:text-[#94A3B8]">Get reminders to log open trading sessions</span>
              </div>
            </div>

            <button
              onClick={() => dispatch(toggleTradeReminders())}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                settings.tradeReminders ? 'bg-emerald-500 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <div className="bg-white dark:bg-[#080D0A] w-4 h-4 rounded-full shadow-md" />
            </button>
          </div>
        </div>
      </Card>

      {/* 3. Account Actions */}
      <Card title="3. Account Controls" subtitle="Session and account deletion options">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-[#151F1A] border border-slate-200 dark:border-[#26382E]">
            <div className="flex flex-col">
              <span className="text-sm font-black text-slate-800 dark:text-[#F8FAFC]">Log Out of Account</span>
              <span className="text-xs text-slate-500 dark:text-[#94A3B8]">End active session on this device</span>
            </div>
            <Button variant="outline" icon={LogOut} onClick={handleLogout}>
              Log Out
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black text-rose-800 dark:text-rose-300">Delete Account Permanently</span>
                <span className="text-xs text-rose-600/80 dark:text-rose-400/80 font-medium">
                  Irreversible action: Deletes user profile and all recorded trade entries from database
                </span>
              </div>
            </div>

            <Button variant="danger" icon={Trash2} onClick={handleDeleteAccount}>
              Delete Account
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;
