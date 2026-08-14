import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../services/api';

const STORAGE_KEY = 'trade_journal_accounts';

const loadLocalAccounts = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (err) {
    return [];
  }
};

const saveLocalAccounts = (accounts) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  } catch (err) {
    // Ignore storage errors
  }
};

// Fetch user accounts from backend
export const fetchAccounts = createAsyncThunk(
  'account/fetchAccounts',
  async (_, { getState }) => {
    try {
      const response = await API.get('/accounts');
      if (response.data && Array.isArray(response.data.data)) {
        // Return exact database accounts belonging to logged in user
        saveLocalAccounts(response.data.data);
        return response.data.data;
      }
      return [];
    } catch (error) {
      // Return empty array if error or unauthenticated
      return [];
    }
  }
);

// Create new trading account
export const createAccount = createAsyncThunk(
  'account/createAccount',
  async (accountData, { getState }) => {
    const fBal = Number(accountData.forexBalance) || 0;
    const cBal = Number(accountData.cryptoBalance) || 0;
    const sBal = Number(accountData.stockBalance) || 0;
    const computedInitBal = accountData.initialBalance !== undefined && accountData.initialBalance !== '' 
      ? Number(accountData.initialBalance) 
      : (fBal + cBal + sBal);

    let newAcc;
    try {
      const response = await API.post('/accounts', accountData);
      newAcc = response.data.data;
    } catch (error) {
      newAcc = {
        _id: 'acc_' + Date.now(),
        accountName: accountData.accountName,
        brokerName: accountData.brokerName || accountData.accountName || 'General Broker',
        initialBalance: computedInitBal,
        currentBalance: computedInitBal,
        forexBalance: fBal,
        cryptoBalance: cBal,
        stockBalance: sBal,
        remark: accountData.remark || '',
        accountType: 'Live',
        currency: 'INR',
        createdAt: new Date().toISOString(),
      };
    }

    const currentAccounts = getState().account?.accounts || [];
    const updated = [newAcc, ...currentAccounts.filter((a) => a._id !== newAcc._id)];
    saveLocalAccounts(updated);
    return newAcc;
  }
);

// Delete account
export const deleteAccount = createAsyncThunk(
  'account/deleteAccount',
  async (accountId, { getState }) => {
    try {
      await API.delete(`/accounts/${accountId}`);
    } catch (error) {
      // Ignore API failure for offline mode
    }
    const currentAccounts = getState().account?.accounts || [];
    const updated = currentAccounts.filter((acc) => acc._id !== accountId);
    saveLocalAccounts(updated);
    return accountId;
  }
);

const accountSlice = createSlice({
  name: 'account',
  initialState: {
    accounts: [],
    selectedAccount: 'All', // 'All' or specific accountId
    loading: false,
    error: null,
  },
  reducers: {
    setSelectedAccount: (state, action) => {
      state.selectedAccount = action.payload;
    },
    clearAccounts: (state) => {
      state.accounts = [];
      state.selectedAccount = 'All';
      localStorage.removeItem(STORAGE_KEY);
    },
    addLocalAccount: (state, action) => {
      state.accounts.unshift(action.payload);
      saveLocalAccounts(state.accounts);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Accounts
      .addCase(fetchAccounts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAccounts.fulfilled, (state, action) => {
        state.loading = false;
        state.accounts = action.payload;
      })
      .addCase(fetchAccounts.rejected, (state) => {
        state.loading = false;
        state.accounts = [];
      })
      // Create Account
      .addCase(createAccount.fulfilled, (state, action) => {
        const exists = state.accounts.some((a) => a._id === action.payload._id);
        if (!exists) {
          state.accounts.unshift(action.payload);
        }
        saveLocalAccounts(state.accounts);
      })
      // Delete Account
      .addCase(deleteAccount.fulfilled, (state, action) => {
        state.accounts = state.accounts.filter((acc) => acc._id !== action.payload);
        if (state.selectedAccount === action.payload) {
          state.selectedAccount = 'All';
        }
        saveLocalAccounts(state.accounts);
      });
  },
});

export const { setSelectedAccount, clearAccounts, addLocalAccount } = accountSlice.actions;
export default accountSlice.reducer;
