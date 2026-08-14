import React from 'react';
import { useForm } from 'react-hook-form';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { resetPasswordUser } from '../../redux/slices/authSlice';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Lock, Save, ArrowLeft } from 'lucide-react';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch('password');

  const onSubmit = async (data) => {
    const result = await dispatch(
      resetPasswordUser({
        resetToken: token,
        passwordData: { password: data.password },
      })
    );
    if (resetPasswordUser.fulfilled.match(result)) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center flex flex-col gap-1">
        <h2 className="text-xl font-bold text-white tracking-tight">Create New Password</h2>
        <p className="text-xs text-slate-400">
          Enter your new password below to reset your account credentials
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          label="New Password"
          type="password"
          placeholder="••••••••"
          required
          icon={Lock}
          error={errors.password?.message}
          {...register('password', {
            required: 'New Password is required',
            minLength: {
              value: 8,
              message: 'Password must contain at least 8 characters',
            },
          })}
        />

        <Input
          label="Confirm New Password"
          type="password"
          placeholder="••••••••"
          required
          icon={Lock}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Please confirm your new password',
            validate: (value) =>
              value === password || 'Confirm Password must match New Password',
          })}
        />

        <Button
          type="submit"
          variant="primary"
          icon={Save}
          loading={loading}
          className="w-full mt-2 py-3"
        >
          Reset Password & Login
        </Button>

        <Link
          to="/login"
          className="flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 mt-2 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
        </Link>
      </form>
    </div>
  );
};

export default ResetPasswordPage;
