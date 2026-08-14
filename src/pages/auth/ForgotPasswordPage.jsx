import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { forgotPasswordUser } from '../../redux/slices/authSlice';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Mail, ArrowLeft, Send, KeyRound } from 'lucide-react';

const ForgotPasswordPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [resetData, setResetData] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    const result = await dispatch(forgotPasswordUser(data));
    setLoading(false);
    if (forgotPasswordUser.fulfilled.match(result)) {
      setResetData(result.payload);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center flex flex-col gap-1">
        <h2 className="text-xl font-bold text-white tracking-tight">Forgot Password</h2>
        <p className="text-xs text-slate-400">
          Enter your registered email address to receive password reset instructions
        </p>
      </div>

      {resetData ? (
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
            <KeyRound className="w-4 h-4" /> Reset link dispatched!
          </div>
          <p className="text-xs text-slate-300">
            A password reset token has been generated for <strong>{resetData.email}</strong>.
          </p>

          {/* Quick Sandbox Helper to jump directly to Reset Password Flow */}
          {resetData.resetToken && (
            <div className="p-3 rounded bg-slate-900 border border-slate-800 flex flex-col gap-2">
              <span className="text-[10px] uppercase font-bold text-slate-400">
                Sandbox Password Reset Token Generated:
              </span>
              <code className="text-xs text-emerald-400 font-mono break-all bg-slate-950 p-2 rounded border border-slate-800">
                {resetData.resetToken}
              </code>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(`/reset-password/${resetData.resetToken}`)}
                className="mt-1 w-full"
              >
                Proceed to Create New Password
              </Button>
            </div>
          )}

          <Link to="/login" className="mt-2">
            <Button variant="outline" size="sm" icon={ArrowLeft} className="w-full">
              Back to Login
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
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

          <Button
            type="submit"
            variant="primary"
            icon={Send}
            loading={loading}
            className="w-full mt-2 py-3"
          >
            Send Reset Link
          </Button>

          <Link
            to="/login"
            className="flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 mt-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
          </Link>
        </form>
      )}
    </div>
  );
};

export default ForgotPasswordPage;
