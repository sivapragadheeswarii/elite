import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { changeUserPassword } from '../../redux/slices/profileSlice';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Lock, Save, X, ArrowLeft } from 'lucide-react';

const ChangePasswordPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.profile);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const newPassword = watch('newPassword');

  const onSubmit = async (data) => {
    const result = await dispatch(changeUserPassword(data));
    if (changeUserPassword.fulfilled.match(result)) {
      navigate('/profile');
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-6 max-w-xl mx-auto">
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => navigate('/profile')}
          className="p-2 text-slate-600 hover:text-slate-900 bg-white border border-slate-200/90 rounded-xl shadow-2xs cursor-pointer transition-all active:scale-95 shrink-0"
          title="Back to Profile"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <div className="flex flex-col gap-0.5 min-w-0">
          <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight truncate">Change Password</h1>
          <p className="text-[10px] sm:text-xs font-semibold text-slate-500 truncate">
            Ensure your account is using a long, random password to stay secure
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        <Card title="Security Credentials">
          <div className="flex flex-col gap-4">
            <Input
              label="Current Password"
              type="password"
              placeholder="••••••••"
              required
              icon={Lock}
              error={errors.currentPassword?.message}
              {...register('currentPassword', {
                required: 'Current password is required',
              })}
            />

            <Input
              label="New Password"
              type="password"
              placeholder="••••••••"
              required
              icon={Lock}
              error={errors.newPassword?.message}
              {...register('newPassword', {
                required: 'New password is required',
                minLength: {
                  value: 8,
                  message: 'New password must contain at least 8 characters',
                },
              })}
            />

            <Input
              label="Confirm New Password"
              type="password"
              placeholder="••••••••"
              required
              icon={Lock}
              error={errors.confirmNewPassword?.message}
              {...register('confirmNewPassword', {
                required: 'Please confirm your new password',
                validate: (val) =>
                  val === newPassword || 'Confirm Password must match New Password',
              })}
            />
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            icon={X}
            onClick={() => navigate('/profile')}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="primary"
            icon={Save}
            loading={loading}
          >
            Update Password
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ChangePasswordPage;
