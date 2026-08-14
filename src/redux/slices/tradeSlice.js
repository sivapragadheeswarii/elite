import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as tradeService from '../../services/tradeService';
import toast from 'react-hot-toast';

export const fetchTrades = createAsyncThunk(
  'trade/fetchTrades',
  async (params, { rejectWithValue }) => {
    try {
      const data = await tradeService.getTrades(params);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch trades');
    }
  }
);

export const fetchTradeById = createAsyncThunk(
  'trade/fetchTradeById',
  async (id, { rejectWithValue }) => {
    try {
      const data = await tradeService.getTradeById(id);
      return data.trade;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch trade details');
    }
  }
);

export const createTrade = createAsyncThunk(
  'trade/createTrade',
  async (tradeData, { rejectWithValue }) => {
    try {
      const data = await tradeService.createTrade(tradeData);
      toast.success(data.message || 'Trade recorded successfully!');
      return data.trade;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to record trade');
    }
  }
);

export const updateTrade = createAsyncThunk(
  'trade/updateTrade',
  async ({ id, tradeData }, { rejectWithValue }) => {
    try {
      const data = await tradeService.updateTrade(id, tradeData);
      toast.success(data.message || 'Trade updated successfully!');
      return data.trade;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update trade');
    }
  }
);

export const deleteTrade = createAsyncThunk(
  'trade/deleteTrade',
  async (id, { rejectWithValue }) => {
    try {
      await tradeService.deleteTrade(id);
      toast.success('Trade deleted successfully');
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete trade');
    }
  }
);

const tradeSlice = createSlice({
  name: 'trade',
  initialState: {
    trades: [],
    selectedTrade: null,
    totalTrades: 0,
    totalPages: 1,
    currentPage: 1,
    loading: false,
    error: null,
  },
  reducers: {
    clearSelectedTrade: (state) => {
      state.selectedTrade = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Trades
      .addCase(fetchTrades.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTrades.fulfilled, (state, action) => {
        state.loading = false;
        state.trades = action.payload.trades;
        state.totalTrades = action.payload.totalTrades;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
      })
      .addCase(fetchTrades.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Trade By ID
      .addCase(fetchTradeById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTradeById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedTrade = action.payload;
      })
      .addCase(fetchTradeById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Trade
      .addCase(createTrade.pending, (state) => {
        state.loading = true;
      })
      .addCase(createTrade.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.trades = [action.payload, ...state.trades];
          state.totalTrades += 1;
        }
      })
      .addCase(createTrade.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Trade
      .addCase(deleteTrade.fulfilled, (state, action) => {
        state.trades = state.trades.filter((t) => t._id !== action.payload);
        state.totalTrades = Math.max(0, state.totalTrades - 1);
      });
  },
});

export const { clearSelectedTrade } = tradeSlice.actions;
export default tradeSlice.reducer;
