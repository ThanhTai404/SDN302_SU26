import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import api, { apiErrorMessage } from '../../api/client';

export const fetchQuestions = createAsyncThunk('questions/fetchAll', async (_, thunkApi) => {
  try {
    return (await api.get('/questions')).data;
  } catch (error) {
    return thunkApi.rejectWithValue(apiErrorMessage(error));
  }
});

export const createQuestion = createAsyncThunk(
  'questions/create',
  async (payload, thunkApi) => {
    try {
      return (await api.post('/questions', payload)).data;
    } catch (error) {
      return thunkApi.rejectWithValue(apiErrorMessage(error));
    }
  }
);

export const updateQuestion = createAsyncThunk(
  'questions/update',
  async ({ id, payload }, thunkApi) => {
    try {
      return (await api.put(`/questions/${id}`, payload)).data;
    } catch (error) {
      return thunkApi.rejectWithValue(apiErrorMessage(error));
    }
  }
);

export const deleteQuestion = createAsyncThunk(
  'questions/delete',
  async (id, thunkApi) => {
    try {
      await api.delete(`/questions/${id}`);
      return id;
    } catch (error) {
      return thunkApi.rejectWithValue(apiErrorMessage(error));
    }
  }
);

const questionsSlice = createSlice({
  name: 'questions',
  initialState: { items: [], loading: false, saving: false, error: null },
  reducers: {
    clearQuestionError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuestions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuestions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchQuestions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createQuestion.fulfilled, (state, action) => {
        state.saving = false;
        state.items.unshift(action.payload);
      })
      .addCase(updateQuestion.fulfilled, (state, action) => {
        state.saving = false;
        const index = state.items.findIndex((question) => question._id === action.payload._id);
        if (index >= 0) state.items[index] = action.payload;
      })
      .addCase(deleteQuestion.fulfilled, (state, action) => {
        state.saving = false;
        state.items = state.items.filter((question) => question._id !== action.payload);
      })
      .addMatcher(
        (action) =>
          [
            createQuestion.pending.type,
            updateQuestion.pending.type,
            deleteQuestion.pending.type
          ].includes(action.type),
        (state) => {
          state.saving = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          [
            createQuestion.rejected.type,
            updateQuestion.rejected.type,
            deleteQuestion.rejected.type
          ].includes(action.type),
        (state, action) => {
          state.saving = false;
          state.error = action.payload;
        }
      );
  }
});

export const { clearQuestionError } = questionsSlice.actions;
export default questionsSlice.reducer;
