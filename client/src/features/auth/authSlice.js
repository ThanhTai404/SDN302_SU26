import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import api, { apiErrorMessage } from '../../api/client';

const token = localStorage.getItem('simplequiz_token');
const storedUser = localStorage.getItem('simplequiz_user');

function readStoredUser(value) {
  if (!value || value === 'undefined' || value === 'null') return null;
  try {
    return JSON.parse(value);
  } catch {
    localStorage.removeItem('simplequiz_user');
    return null;
  }
}

const initialState = {
  token,
  user: readStoredUser(storedUser),
  loading: false,
  restored: !token,
  error: null
};

export const login = createAsyncThunk('auth/login', async (credentials, thunkApi) => {
  try {
    const response = await api.post('/users/login', credentials);
    return response.data;
  } catch (error) {
    return thunkApi.rejectWithValue(apiErrorMessage(error));
  }
});

export const signup = createAsyncThunk('auth/signup', async (credentials, thunkApi) => {
  try {
    const response = await api.post('/users/signup', credentials);
    return response.data;
  } catch (error) {
    return thunkApi.rejectWithValue(apiErrorMessage(error));
  }
});

export const restoreSession = createAsyncThunk('auth/restore', async (_, thunkApi) => {
  try {
    const response = await api.get('/users/me');
    return response.data.user;
  } catch (error) {
    return thunkApi.rejectWithValue(apiErrorMessage(error));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      state.error = null;
      state.restored = true;
      localStorage.removeItem('simplequiz_token');
      localStorage.removeItem('simplequiz_user');
    },
    clearAuthError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.restored = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        localStorage.setItem('simplequiz_token', action.payload.token);
        localStorage.setItem('simplequiz_user', JSON.stringify(action.payload.user));
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(signup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signup.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(signup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(restoreSession.pending, (state) => {
        state.loading = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.loading = false;
        state.restored = true;
        state.user = action.payload;
        localStorage.setItem('simplequiz_user', JSON.stringify(action.payload));
      })
      .addCase(restoreSession.rejected, (state) => {
        state.loading = false;
        state.restored = true;
        state.token = null;
        state.user = null;
        localStorage.removeItem('simplequiz_token');
        localStorage.removeItem('simplequiz_user');
      });
  }
});

export const { clearAuthError, logout } = authSlice.actions;
export default authSlice.reducer;
