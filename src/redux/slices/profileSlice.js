import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as profileService from '../../services/profileService';
import toast from 'react-hot-toast';

export const fetchProfile = createAsyncThunk(
  'profile/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const data = await profileService.getProfile();
      return data.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch profile details'
      );
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  'profile/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const data = await profileService.updateProfile(profileData);
      toast.success(data.message || 'Profile updated successfully!');
      return data.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update profile'
      );
    }
  }
);

export const changeUserPassword = createAsyncThunk(
  'profile/changePassword',
  async (passwordData, { rejectWithValue }) => {
    try {
      const data = await profileService.changePassword(passwordData);
      toast.success(data.message || 'Password changed successfully!');
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to change password'
      );
    }
  }
);

export const updateUserSettings = createAsyncThunk(
  'profile/updateSettings',
  async (settingsData, { rejectWithValue }) => {
    try {
      const data = await profileService.updateSettings(settingsData);
      toast.success(data.message || 'Settings updated successfully!');
      return settingsData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update settings'
      );
    }
  }
);

export const deleteUserAccount = createAsyncThunk(
  'profile/deleteAccount',
  async (_, { rejectWithValue }) => {
    try {
      const data = await profileService.deleteAccount();
      toast.success(data.message || 'Account permanently deleted');
      return null;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to delete account'
      );
    }
  }
);

const profileSlice = createSlice({
  name: 'profile',
  initialState: {
    userProfile: null,
    settings: {
      emailNotifications: true,
      tradeReminders: true,
    },
    loading: false,
    error: null,
  },
  reducers: {
    toggleEmailNotifications: (state) => {
      state.settings.emailNotifications = !state.settings.emailNotifications;
    },
    toggleTradeReminders: (state) => {
      state.settings.tradeReminders = !state.settings.tradeReminders;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Profile
      .addCase(fetchProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.userProfile = action.payload;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Profile
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.userProfile = action.payload;
      });
  },
});

export const {
  toggleEmailNotifications,
  toggleTradeReminders,
} = profileSlice.actions;
export default profileSlice.reducer;
