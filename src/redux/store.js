import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import tradeReducer from './slices/tradeSlice';
import dashboardReducer from './slices/dashboardSlice';
import analyticsReducer from './slices/analyticsSlice';
import profileReducer from './slices/profileSlice';
import accountReducer from './slices/accountSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    trade: tradeReducer,
    dashboard: dashboardReducer,
    analytics: analyticsReducer,
    profile: profileReducer,
    account: accountReducer,
  },
  devTools: import.meta.env.NODE_ENV !== 'production',
});
