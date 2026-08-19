import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as authService from '../../services/authService';
import { clearAccounts } from './accountSlice';
import { clearStrategies } from './strategySlice';
import toast from 'react-hot-toast';

export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { dispatch, rejectWithValue }) => {
    try {
      const data = await authService.register(userData);
      localStorage.removeItem('trade_journal_accounts');
      localStorage.removeItem('trade_journal_strategies');
      dispatch(clearAccounts());
      dispatch(clearStrategies());
      toast.success(data.message || 'Registration successful!');
      return data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Registration failed');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (userData, { dispatch, rejectWithValue }) => {
    try {
      const data = await authService.login(userData);
      localStorage.removeItem('trade_journal_accounts');
      localStorage.removeItem('trade_journal_strategies');
      dispatch(clearAccounts());
      dispatch(clearStrategies());
      toast.success(data.message || 'Welcome back!');
      return data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  }
);

export const adminLoginUser = createAsyncThunk(
  'auth/adminLogin',
  async (adminData, { dispatch, rejectWithValue }) => {
    try {
      const data = await authService.adminLogin(adminData);
      localStorage.removeItem('trade_journal_accounts');
      localStorage.removeItem('trade_journal_strategies');
      dispatch(clearAccounts());
      dispatch(clearStrategies());
      toast.success(data.message || 'Admin Authentication successful!');
      return data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Admin authentication failed');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await authService.logout();
      localStorage.removeItem('trade_journal_accounts');
      localStorage.removeItem('trade_journal_strategies');
      dispatch(clearAccounts());
      dispatch(clearStrategies());
      toast.success('Logged out successfully');
      return null;
    } catch (error) {
      localStorage.removeItem('trade_journal_accounts');
      localStorage.removeItem('trade_journal_strategies');
      dispatch(clearAccounts());
      dispatch(clearStrategies());
      return rejectWithValue(error.response?.data?.message || 'Logout failed');
    }
  }
);

export const checkAuthStatus = createAsyncThunk(
  'auth/checkAuthStatus',
  async (_, { rejectWithValue }) => {
    try {
      const data = await authService.getMe();
      return data.user;
    } catch (error) {
      return rejectWithValue(null);
    }
  }
);

export const forgotPasswordUser = createAsyncThunk(
  'auth/forgotPassword',
  async (emailData, { rejectWithValue }) => {
    try {
      const data = await authService.forgotPassword(emailData);
      toast.success(data.message || 'Reset instructions generated successfully!');
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send reset link');
    }
  }
);

export const resetPasswordUser = createAsyncThunk(
  'auth/resetPassword',
  async ({ resetToken, passwordData }, { rejectWithValue }) => {
    try {
      const data = await authService.resetPassword(resetToken, passwordData);
      toast.success(data.message || 'Password reset successful!');
      return data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Password reset failed');
    }
  }
);

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: true,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setDemoUser: (state) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = {
        _id: 'demo-user-id',
        name: 'Demo Trader',
        email: 'demo@trading.com',
        role: 'trader',
        subscriptionStatus: 'free_trial',
        subscriptionPlan: '1 Year Free Trial',
        createdAt: new Date().toISOString(),
      };
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      // Admin Login
      .addCase(adminLoginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adminLoginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(adminLoginUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
      })
      // Check Auth Status
      .addCase(checkAuthStatus.pending, (state) => {
        state.loading = true;
      })
      .addCase(checkAuthStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(checkAuthStatus.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
      })
      // Reset Password
      .addCase(resetPasswordUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      });
  },
});

export const { clearError, setDemoUser } = authSlice.actions;
export default authSlice.reducer;
