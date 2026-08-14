import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, updateUserProfile } from '../../redux/slices/profileSlice';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import { formatDate } from '../../utils/formatters';
import { User, Phone, Mail, Save, X, Lock, Calendar, ArrowLeft } from 'lucide-react';

const EditProfilePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userProfile, loading } = useSelector((state) => state.profile);
  const { user: authUser } = useSelector((state) => state.auth);

  const currentUser = userProfile || authUser;
  const isAdmin =
    currentUser?.role?.toLowerCase() === 'admin' ||
    currentUser?.isAdmin === true ||
    (currentUser?.email && currentUser.email.toLowerCase().includes('admin'));

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      mobileNumber: '',
      tradingExperience: 'Beginner',
      preferredMarket: 'Stocks',
    },
  });

  useEffect(() => {
    if (!userProfile) {
      dispatch(fetchProfile());
    }
  }, [dispatch, userProfile]);

  useEffect(() => {
    if (currentUser) {
      reset({
        name: currentUser.name || '',
        mobileNumber: currentUser.mobileNumber || '',
        tradingExperience: currentUser.tradingExperience || 'Beginner',
        preferredMarket: currentUser.preferredMarket || 'Stocks',
      });
    }
  }, [currentUser, reset]);

  const onSubmit = async (data) => {
    const result = await dispatch(updateUserProfile(data));
    if (updateUserProfile.fulfilled.match(result)) {
      navigate('/profile');
    }
  };

  if (loading && !currentUser) {
    return <Loader label="Loading profile details..." />;
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => navigate('/profile')}
          className="p-2 text-slate-600 hover:text-slate-900 bg-white border border-slate-200/90 rounded-xl shadow-2xs cursor-pointer transition-all active:scale-95 shrink-0"
          title="Back to Profile"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <div className="flex flex-col gap-0.5 min-w-0">
          <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight truncate">
            {isAdmin ? 'Edit Admin Profile' : 'Edit Profile'}
          </h1>
          <p className="text-[10px] sm:text-xs font-semibold text-slate-500 truncate">
            {isAdmin
              ? 'Update your administrative contact details and identity'
              : 'Update your personal details and trading market preferences'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        <Card title="Editable Profile Fields">
          <div className="flex flex-col gap-4">
            <Input
              label="Full Name"
              type="text"
              required
              icon={User}
              error={errors.name?.message}
              {...register('name', { required: 'Full Name is required' })}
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
                  const digitsOnly = val ? val.replace(/\D/g, '') : '';
                  if (digitsOnly.length < 10) {
                    return 'Mobile number must be at least 10 digits';
                  }
                  return true;
                },
              })}
            />

            {!isAdmin && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Trading Experience"
                  options={['Beginner', 'Intermediate', 'Advanced']}
                  {...register('tradingExperience')}
                />

                <Select
                  label="Preferred Market"
                  options={['Stocks', 'Options', 'Futures', 'Forex', 'Crypto']}
                  {...register('preferredMarket')}
                />
              </div>
            )}
          </div>
        </Card>

        {/* Non Editable Information */}
        <Card title="Non-Editable Profile Attributes">
          <div className="flex flex-col gap-4 opacity-75">
            <div className="relative">
              <Input
                label="Email Address (Non-Editable)"
                type="email"
                value={currentUser?.email || ''}
                disabled
                icon={Mail}
              />
              <Lock className="w-4 h-4 text-slate-500 absolute right-3 top-9" />
            </div>

            <div className="relative">
              <Input
                label="Account Created Date (Non-Editable)"
                type="text"
                value={currentUser?.createdAt ? formatDate(currentUser.createdAt, 'MMMM DD, YYYY') : 'N/A'}
                disabled
                icon={Calendar}
              />
              <Lock className="w-4 h-4 text-slate-500 absolute right-3 top-9" />
            </div>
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
            Update Profile
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditProfilePage;
