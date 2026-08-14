import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as analyticsService from '../../services/analyticsService';

export const fetchAnalyticsData = createAsyncThunk(
  'analytics/fetchData',
  async (params, { rejectWithValue }) => {
    try {
      const data = await analyticsService.getAnalyticsData(params);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to load analytics data'
      );
    }
  }
);

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState: {
    summary: {
      totalTrades: 0,
      totalProfit: 0,
      totalLoss: 0,
      winRate: 0,
      averageProfit: 0,
      averageLoss: 0,
    },
    charts: {
      monthlyPnL: [],
      weeklyPerformance: [],
      winLossPie: [],
    },
    timeframe: 'month',
    loading: true,
    error: null,
  },
  reducers: {
    setTimeframe: (state, action) => {
      state.timeframe = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalyticsData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAnalyticsData.fulfilled, (state, action) => {
        state.loading = false;
        state.summary = action.payload.summary;
        state.charts = action.payload.charts;
        state.timeframe = action.payload.timeframe || state.timeframe;
      })
      .addCase(fetchAnalyticsData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setTimeframe } = analyticsSlice.actions;
export default analyticsSlice.reducer;
