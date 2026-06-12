import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import api, { apiErrorMessage } from '../../api/client';

export const fetchQuizzes = createAsyncThunk('quizzes/fetchAll', async (_, thunkApi) => {
  try {
    return (await api.get('/quizzes')).data;
  } catch (error) {
    return thunkApi.rejectWithValue(apiErrorMessage(error));
  }
});

export const createQuiz = createAsyncThunk('quizzes/create', async (payload, thunkApi) => {
  try {
    return (await api.post('/quizzes', payload)).data;
  } catch (error) {
    return thunkApi.rejectWithValue(apiErrorMessage(error));
  }
});

export const updateQuiz = createAsyncThunk(
  'quizzes/update',
  async ({ id, payload }, thunkApi) => {
    try {
      return (await api.put(`/quizzes/${id}`, payload)).data;
    } catch (error) {
      return thunkApi.rejectWithValue(apiErrorMessage(error));
    }
  }
);

export const deleteQuiz = createAsyncThunk('quizzes/delete', async (id, thunkApi) => {
  try {
    await api.delete(`/quizzes/${id}`);
    return id;
  } catch (error) {
    return thunkApi.rejectWithValue(apiErrorMessage(error));
  }
});

const quizzesSlice = createSlice({
  name: 'quizzes',
  initialState: { items: [], loading: false, saving: false, error: null },
  reducers: {
    clearQuizError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuizzes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuizzes.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchQuizzes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createQuiz.fulfilled, (state, action) => {
        state.saving = false;
        state.items.unshift(action.payload);
      })
      .addCase(updateQuiz.fulfilled, (state, action) => {
        state.saving = false;
        const index = state.items.findIndex((quiz) => quiz._id === action.payload._id);
        if (index >= 0) state.items[index] = action.payload;
      })
      .addCase(deleteQuiz.fulfilled, (state, action) => {
        state.saving = false;
        state.items = state.items.filter((quiz) => quiz._id !== action.payload);
      })
      .addMatcher(
        (action) =>
          [createQuiz.pending.type, updateQuiz.pending.type, deleteQuiz.pending.type].includes(
            action.type
          ),
        (state) => {
          state.saving = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          [createQuiz.rejected.type, updateQuiz.rejected.type, deleteQuiz.rejected.type].includes(
            action.type
          ),
        (state, action) => {
          state.saving = false;
          state.error = action.payload;
        }
      );
  }
});

export const { clearQuizError } = quizzesSlice.actions;
export default quizzesSlice.reducer;
