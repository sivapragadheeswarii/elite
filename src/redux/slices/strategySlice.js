import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../services/api';

const getUserStorageKey = (state) => {
  const user = state?.auth?.user;
  return user?._id ? `trade_journal_strategies_${user._id}` : 'trade_journal_strategies_guest';
};

const loadUserStrategies = (storageKey) => {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : [];
  } catch (err) {
    return [];
  }
};

const saveUserStrategies = (storageKey, strategies) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(strategies));
  } catch (err) {
    // Ignore storage errors
  }
};

export const fetchStrategies = createAsyncThunk(
  'strategy/fetchStrategies',
  async (_, { getState }) => {
    const storageKey = getUserStorageKey(getState());
    try {
      const response = await API.get('/strategies');
      if (response.data && Array.isArray(response.data.strategies)) {
        saveUserStrategies(storageKey, response.data.strategies);
        return response.data.strategies;
      }
      return loadUserStrategies(storageKey);
    } catch (error) {
      return loadUserStrategies(storageKey);
    }
  }
);

export const createStrategy = createAsyncThunk(
  'strategy/createStrategy',
  async (strategyData, { getState }) => {
    let newStrat;
    try {
      const response = await API.post('/strategies', strategyData);
      newStrat = response.data.strategy;
    } catch (error) {
      newStrat = {
        _id: 'strat_' + Date.now(),
        name: strategyData.name,
        riskRewardRatio: strategyData.riskRewardRatio || '',
        segment: strategyData.segment || 'Stocks',
        description: strategyData.description || '',
        rules: strategyData.rules || [],
        isActive: true,
        createdAt: new Date().toISOString(),
      };
    }

    const currentStrats = getState().strategy?.strategies || [];
    const updated = [newStrat, ...currentStrats.filter((s) => s._id !== newStrat._id)];
    saveUserStrategies(getUserStorageKey(getState()), updated);
    return newStrat;
  }
);

export const updateStrategy = createAsyncThunk(
  'strategy/updateStrategy',
  async ({ id, strategyData }, { getState }) => {
    let updatedStrat;
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(id);
    if (isMongoId) {
      try {
        const response = await API.put(`/strategies/${id}`, strategyData);
        updatedStrat = response.data.strategy;
      } catch (error) {
        const currentStrats = getState().strategy?.strategies || [];
        const existing = currentStrats.find((s) => s._id === id);
        updatedStrat = {
          ...(existing || {}),
          ...strategyData,
          _id: id,
          updatedAt: new Date().toISOString(),
        };
      }
    } else {
      const currentStrats = getState().strategy?.strategies || [];
      const existing = currentStrats.find((s) => s._id === id);
      updatedStrat = {
        ...(existing || {}),
        ...strategyData,
        _id: id,
        updatedAt: new Date().toISOString(),
      };
    }

    const currentStrats = getState().strategy?.strategies || [];
    const updated = currentStrats.map((s) => (s._id === id ? updatedStrat : s));
    saveUserStrategies(getUserStorageKey(getState()), updated);
    return updatedStrat;
  }
);

export const deleteStrategy = createAsyncThunk(
  'strategy/deleteStrategy',
  async (id, { getState }) => {
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(id);
    if (isMongoId) {
      try {
        await API.delete(`/strategies/${id}`);
      } catch (error) {
        // Ignore backend error for local fallback
      }
    }
    const currentStrats = getState().strategy?.strategies || [];
    const updated = currentStrats.filter((s) => s._id !== id);
    saveUserStrategies(getUserStorageKey(getState()), updated);
    return id;
  }
);

const strategySlice = createSlice({
  name: 'strategy',
  initialState: {
    strategies: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearStrategies: (state) => {
      state.strategies = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStrategies.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchStrategies.fulfilled, (state, action) => {
        state.loading = false;
        state.strategies = action.payload;
      })
      .addCase(fetchStrategies.rejected, (state) => {
        state.loading = false;
      })
      .addCase(createStrategy.fulfilled, (state, action) => {
        state.strategies.unshift(action.payload);
      })
      .addCase(updateStrategy.fulfilled, (state, action) => {
        state.strategies = state.strategies.map((s) => (s._id === action.payload._id ? action.payload : s));
      })
      .addCase(deleteStrategy.fulfilled, (state, action) => {
        state.strategies = state.strategies.filter((s) => s._id !== action.payload);
      });
  },
});

export const { clearStrategies } = strategySlice.actions;
export default strategySlice.reducer;
