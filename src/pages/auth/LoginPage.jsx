import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, setDemoUser } from '../../redux/slices/authSlice';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Mail, Lock, LogIn, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);
  const [rememberMe, setRememberMe] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    const result = await dispatch(loginUser(data));
    if (loginUser.fulfilled.match(result)) {
      const userRole = result.payload?.role;
      if (userRole === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    }
  };

  const handleQuickDemoAccess = () => {
    dispatch(setDemoUser());
    toast.success('Bypassed login - Entered Trader Dashboard');
    navigate('/dashboard');
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-md mx-auto">
      {/* Header Info */}
      <div className="text-center flex flex-col gap-1.5">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Welcome Back</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Sign in to access your trading workspace or Admin Dashboard
        </p>
      </div>

      {/* SINGLE UNIFIED LOGIN FORM */}
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 mt-1">
        <Input
          label="Email Address or Mobile Number"
          type="text"
          placeholder="trader@example.com or admin@trading.com"
          required
          icon={Mail}
          error={errors.identifier?.message}
          {...register('identifier', {
            required: 'Email Address or Mobile Number is required',
          })}
        />

        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          required
          icon={Lock}
          error={errors.password?.message}
          {...register('password', {
            required: 'Password is required',
          })}
        />

        <div className="flex items-center justify-between text-xs mt-1">
          <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 cursor-pointer select-none font-medium">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
            />
            <span>Remember Me</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-emerald-600 dark:text-emerald-400 hover:underline font-bold transition-colors"
          >
            Forgot Password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          icon={LogIn}
          loading={loading}
          className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
        >
          Sign In
        </Button>

        {/* TEMPORARY QUICK BYPASS DEMO BUTTON */}
        <button
          type="button"
          onClick={handleQuickDemoAccess}
          className="w-full py-2.5 px-4 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white font-extrabold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
        >
          <Zap className="w-4 h-4 fill-current" />
          <span>⚡ Skip Login & Go to Dashboard (Demo Mode)</span>
        </button>

        <div className="text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-[#1F3A2E] pt-4 flex items-center justify-center gap-1.5">
          <span>Don't have an account?</span>
          <Link
            to="/register"
            className="text-emerald-600 dark:text-emerald-400 hover:underline font-bold transition-colors"
          >
            Create Account
          </Link>
        </div>
      </form>
    </div>
  );
};

export default LoginPage;
