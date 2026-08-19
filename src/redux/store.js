import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import tradeReducer from './slices/tradeSlice';
import dashboardReducer from './slices/dashboardSlice';
import analyticsReducer from './slices/analyticsSlice';
import profileReducer from './slices/profileSlice';
import accountReducer from './slices/accountSlice';
import strategyReducer from './slices/strategySlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    trade: tradeReducer,
    dashboard: dashboardReducer,
    analytics: analyticsReducer,
    profile: profileReducer,
    account: accountReducer,
    strategy: strategyReducer,
  },
  devTools: import.meta.env.NODE_ENV !== 'production',
});
