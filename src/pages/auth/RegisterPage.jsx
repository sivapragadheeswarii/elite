import React from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../../redux/slices/authSlice';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import { User, Mail, Phone, Lock, UserPlus, ShieldCheck, Sliders } from 'lucide-react';

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      mobileNumber: '',
      password: '',
      confirmPassword: '',
      tradingExperience: 'Beginner',
      preferredMarket: 'Stocks',
      agreedToTerms: false,
      agreedToPrivacy: false,
    },
  });

  const password = watch('password');

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      agreedToTerms: true,
      agreedToPrivacy: true,
    };
    const result = await dispatch(registerUser(payload));
    if (registerUser.fulfilled.match(result)) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full mx-auto">
      {/* Header Info */}
      <div className="text-center flex flex-col gap-1.5">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Create Your Trader Account
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Join the Trading Journal workspace to record, analyze, and optimize your trades.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6 mt-2">
        {/* 1. Personal Information */}
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-[#1F3A2E] pb-2">
            <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              1. Personal Information
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input
                label="Full Name"
                type="text"
                placeholder="e.g. Alex Mercer"
                required
                icon={User}
                error={errors.name?.message}
                {...register('name', { required: 'Full Name is required' })}
              />
            </div>

            <Input
              label="Email Address"
              type="email"
              placeholder="trader@example.com"
              required
              icon={Mail}
              error={errors.email?.message}
              {...register('email', {
                required: 'Email Address is required',
                pattern: {
                  value: /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                  message: 'Please enter a valid email address',
                },
              })}
            />

            <Input
              label="Mobile Number"
              type="text"
              inputMode="numeric"
              placeholder="e.g. 9876543210"
              required
              icon={Phone}
              error={errors.mobileNumber?.message}
              {...register('mobileNumber', {
                required: 'Mobile Number is required',
                validate: (val) => {
                  const digitsOnly = val.replace(/\D/g, '');
                  if (digitsOnly.length < 10) {
                    return 'Mobile number must be at least 10 digits';
                  }
                  return true;
                },
              })}
            />
          </div>
        </div>

        {/* 2. Account Security */}
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-[#1F3A2E] pb-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              2. Account Security
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              required
              icon={Lock}
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 8,
                  message: 'Password must contain at least 8 characters',
                },
              })}
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              required
              icon={Lock}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword', {
                required: 'Confirm Password is required',
                validate: (value) =>
                  value === password || 'Confirm Password must match Password',
              })}
            />
          </div>
        </div>

        {/* 3. Trading Profile & Preferences */}
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-[#1F3A2E] pb-2">
            <Sliders className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              3. Trading Profile & Preferences
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Trading Experience"
              options={['Beginner', 'Intermediate', 'Advanced']}
              error={errors.tradingExperience?.message}
              {...register('tradingExperience')}
            />

            <Select
              label="Preferred Market"
              options={['Stocks', 'Options', 'Futures', 'Forex', 'Crypto']}
              error={errors.preferredMarket?.message}
              {...register('preferredMarket')}
            />
          </div>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          variant="primary"
          icon={UserPlus}
          loading={loading}
          className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
        >
          Create Account
        </Button>
      </form>

      {/* Footer Link */}
      <div className="text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-[#1F3A2E] pt-4">
        Already have an account?{' '}
        <Link
          to="/login"
          className="text-emerald-600 dark:text-emerald-400 hover:underline font-bold transition-colors"
        >
          Login
        </Link>
      </div>
    </div>
  );
};

export default RegisterPage;
