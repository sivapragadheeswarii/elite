import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, deleteUserAccount } from '../../redux/slices/profileSlice';
import { logoutUser } from '../../redux/slices/authSlice';
import Loader from '../../components/common/Loader';
import { formatDate } from '../../utils/formatters';
import {
  User,
  Mail,
  Phone,
  Calendar,
  Award,
  Edit3,
  KeyRound,
  Tag,
  ShieldCheck,
  Briefcase,
  LogOut,
  Trash2,
  AlertTriangle,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userProfile, loading } = useSelector((state) => state.profile);
  const { user: authUser } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  const user = userProfile || authUser;

  const handleLogout = () => {
    dispatch(logoutUser());
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'CAUTION: Are you sure you want to permanently delete your account and all trade logs? This action CANNOT be undone!'
    );

    if (confirmed) {
      const doubleCheck = window.prompt(
        'Type "DELETE" to confirm account deletion:'
      );

      if (doubleCheck === 'DELETE') {
        try {
          const result = await dispatch(deleteUserAccount());
          if (deleteUserAccount.fulfilled.match(result)) {
            dispatch(logoutUser());
            navigate('/login');
          }
        } catch (err) {
          toast.error('Failed to delete account');
        }
      } else if (doubleCheck !== null) {
        toast.error('Account deletion cancelled: Confirmation word did not match');
      }
    }
  };

  if (loading && !user) {
    return <Loader label="Loading trader profile..." />;
  }

  // Generate initials for Default Avatar
  const getInitials = (nameStr = '') => {
    return nameStr
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const isAdmin =
    user?.role?.toLowerCase() === 'admin' ||
    user?.isAdmin === true ||
    (user?.email && user.email.toLowerCase().includes('admin'));

  return (
    <div className="flex flex-col gap-4 sm:gap-6 max-w-5xl mx-auto w-full pb-16">
      {/* Mobile Top Back Navigation Header */}
      <div className="flex items-center justify-between sm:hidden px-1 pt-1 pb-0.5">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200/90 rounded-xl text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer active:scale-95 transition-all"
        >
          <ArrowLeft className="w-4 h-4 text-slate-600" />
          <span>Back</span>
        </button>
        <span className="text-xs font-black text-slate-800 tracking-tight">
          {isAdmin ? 'Admin Profile' : 'Trader Profile'}
        </span>
        <div className="w-14" /> {/* Spacer for optical alignment */}
      </div>

      {/* 1. Header Executive Banner */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 shadow-2xs relative overflow-hidden border border-slate-200/90">
        <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-5 z-10 text-center sm:text-left">
          {/* Avatar Circle */}
          <div className="w-16 h-16 sm:w-22 sm:h-22 rounded-2xl sm:rounded-3xl bg-emerald-600 flex items-center justify-center text-white font-black text-xl sm:text-3xl shadow-lg shadow-emerald-600/20 ring-4 ring-emerald-50 shrink-0">
            {getInitials(user?.name || (isAdmin ? 'Admin' : 'Trader'))}
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 flex-wrap">
              <h1 className="text-lg sm:text-3xl font-black text-slate-900 tracking-tight">
                {user?.name || 'Administrator'}
              </h1>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9.5px] sm:text-[11px] font-black ${
                isAdmin 
                  ? 'bg-slate-900 text-white border border-slate-800' 
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}>
                <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                {isAdmin ? 'System Administrator' : 'Verified Trader'}
              </span>
            </div>

            <p className="text-[11px] sm:text-sm text-slate-500 font-semibold font-mono">
              {user?.email}
            </p>

            <div className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 mt-0.5 flex-wrap">
              {isAdmin ? (
                <>
                  <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Role: Super Admin
                  </span>
                  <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-extrabold bg-slate-100 text-slate-800 border border-slate-200">
                    Access: Full System Control
                  </span>
                </>
              ) : (
                <>
                  <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-extrabold bg-slate-100 text-slate-800 border border-slate-200">
                    Level: {user?.tradingExperience || 'Beginner'}
                  </span>
                  <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-extrabold bg-slate-100 text-slate-800 border border-slate-200">
                    Market: {user?.preferredMarket || 'Stocks'}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Top Header Actions */}
        <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto z-10">
          <Link
            to="/profile/edit"
            className="flex-1 md:flex-none py-2.5 px-3.5 sm:py-3 sm:px-5 rounded-xl sm:rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-[11px] sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 shadow-xs sm:shadow-md transition-all cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
            <span>Edit Profile</span>
          </Link>
          <Link
            to="/profile/change-password"
            className="flex-1 md:flex-none py-2.5 px-3.5 sm:py-3 sm:px-5 rounded-xl sm:rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-extrabold text-[11px] sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
            <span>Change Password</span>
          </Link>
        </div>
      </div>

      {/* 2. Detailed Profile Cards Grid */}
      <div className={`grid gap-3.5 sm:gap-6 ${isAdmin ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
        {/* Personal Details Card */}
        <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-2xs flex flex-col gap-3.5 sm:gap-5">
          <div className="flex items-center gap-2.5 sm:gap-3 pb-2.5 sm:pb-4 border-b border-slate-100">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
              <User className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-sm sm:text-lg font-black text-slate-900 tracking-tight">
                Personal Information
              </h3>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Identity & contact details</p>
            </div>
          </div>

          <div className={`grid gap-2.5 sm:gap-4 ${isAdmin ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4' : 'grid-cols-1'}`}>
            {/* Full Name */}
            <div className="flex items-center gap-2.5 sm:gap-3.5 p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-50/70 border border-slate-100 min-w-0">
              <div className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-white text-emerald-600 border border-slate-200/70 shadow-2xs shrink-0">
                <User className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[9px] sm:text-[11px] font-black text-slate-400 uppercase tracking-wider truncate">Full Name</span>
                <span className="text-xs sm:text-base font-black text-slate-900 truncate">{user?.name || 'Administrator'}</span>
              </div>
            </div>

            {/* Email Address */}
            <div className="flex items-center gap-2.5 sm:gap-3.5 p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-50/70 border border-slate-100 min-w-0">
              <div className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-white text-blue-600 border border-slate-200/70 shadow-2xs shrink-0">
                <Mail className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[9px] sm:text-[11px] font-black text-slate-400 uppercase tracking-wider truncate">Email Address</span>
                <span className="text-xs sm:text-base font-black font-mono text-slate-900 truncate">{user?.email || 'N/A'}</span>
              </div>
            </div>

            {/* Mobile Number */}
            <div className="flex items-center gap-2.5 sm:gap-3.5 p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-50/70 border border-slate-100 min-w-0">
              <div className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-white text-purple-600 border border-slate-200/70 shadow-2xs shrink-0">
                <Phone className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[9px] sm:text-[11px] font-black text-slate-400 uppercase tracking-wider truncate">Mobile Number</span>
                <span className="text-xs sm:text-base font-black font-mono text-slate-900 truncate">{user?.mobileNumber || 'Not provided'}</span>
              </div>
            </div>

            {/* Admin Provisioned Date (Only if Admin) */}
            {isAdmin && (
              <div className="flex items-center gap-2.5 sm:gap-3.5 p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-50/70 border border-slate-100 min-w-0">
                <div className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-white text-indigo-600 border border-slate-200/70 shadow-2xs shrink-0">
                  <Calendar className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[9px] sm:text-[11px] font-black text-slate-400 uppercase tracking-wider truncate">Admin Provisioned</span>
                  <span className="text-xs sm:text-base font-black font-mono text-slate-900 truncate">
                    {user?.createdAt ? formatDate(user.createdAt, 'MMMM DD, YYYY') : 'System Initialized'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Trading Preferences Card (ONLY rendered for regular Trader accounts) */}
        {!isAdmin && (
          <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-2xs flex flex-col gap-3.5 sm:gap-5">
            <div className="flex items-center gap-2.5 sm:gap-3 pb-2.5 sm:pb-4 border-b border-slate-100">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
              </div>
              <div>
                <h3 className="text-sm sm:text-lg font-black text-slate-900 tracking-tight">
                  Trading Experience & Account
                </h3>
                <p className="text-[10px] sm:text-xs text-slate-500 font-medium">
                  Your market experience & membership
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:gap-4">
              {/* Trading Experience */}
              <div className="flex items-center gap-2.5 sm:gap-3.5 p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-50/70 border border-slate-100 min-w-0">
                <div className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-white text-amber-600 border border-slate-200/70 shadow-2xs shrink-0">
                  <Award className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[9px] sm:text-[11px] font-black text-slate-400 uppercase tracking-wider truncate">Trading Experience</span>
                  <span className="text-xs sm:text-base font-black text-slate-900 truncate">{user?.tradingExperience || 'Beginner'}</span>
                </div>
              </div>

              {/* Preferred Market */}
              <div className="flex items-center gap-2.5 sm:gap-3.5 p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-50/70 border border-slate-100 min-w-0">
                <div className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-white text-teal-600 border border-slate-200/70 shadow-2xs shrink-0">
                  <Tag className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[9px] sm:text-[11px] font-black text-slate-400 uppercase tracking-wider truncate">Preferred Market</span>
                  <span className="text-xs font-black text-slate-900 truncate">{user?.preferredMarket || 'Stocks'}</span>
                </div>
              </div>

              {/* Account Created Date */}
              <div className="flex items-center gap-2.5 sm:gap-3.5 p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-50/70 border border-slate-100 min-w-0">
                <div className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-white text-indigo-600 border border-slate-200/70 shadow-2xs shrink-0">
                  <Calendar className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[9px] sm:text-[11px] font-black text-slate-400 uppercase tracking-wider truncate">Account Created Date</span>
                  <span className="text-xs sm:text-base font-black font-mono text-slate-900 truncate">
                    {user?.createdAt ? formatDate(user.createdAt, 'MMMM DD, YYYY') : 'June 25, 2026'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Account Actions & Security Control */}
      <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-2xs flex flex-col gap-3.5 sm:gap-5 mt-1 sm:mt-2">
        <div className="flex items-center gap-2.5 sm:gap-3 pb-2.5 sm:pb-4 border-b border-slate-100">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
            <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-sm sm:text-lg font-black text-slate-900 tracking-tight">
              Account Actions & Security
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-500 font-medium">Manage session status or remove account access</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* Logout Button */}
          <div className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-3 sm:gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-slate-900 font-black text-xs sm:text-base">
                <LogOut className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 text-slate-700" />
                <span>Log Out Session</span>
              </div>
              <p className="text-[10px] sm:text-xs text-slate-500 font-semibold leading-normal sm:leading-relaxed">
                Sign out of your active trading dashboard on this device.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 sm:py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.99]"
            >
              <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
              <span>Log Out</span>
            </button>
          </div>

          {/* Delete Account Button */}
          <div className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-rose-50/50 border border-rose-200/70 flex flex-col justify-between gap-3 sm:gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-rose-700 font-black text-xs sm:text-base">
                <AlertTriangle className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 text-rose-600" />
                <span>Delete Account</span>
              </div>
              <p className="text-[10px] sm:text-xs text-rose-600/80 font-semibold leading-normal sm:leading-relaxed">
                Permanently delete your profile, saved trades, and account data.
              </p>
            </div>

            <button
              type="button"
              onClick={handleDeleteAccount}
              className="w-full py-2.5 sm:py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[11px] sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.99]"
            >
              <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
              <span>Delete Account</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
