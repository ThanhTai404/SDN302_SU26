import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  quizId: null,
  quizTitle: '',
  questions: [],
  answers: {},
  currentIndex: 0,
  score: 0,
  completed: false
};

const quizAttemptSlice = createSlice({
  name: 'quizAttempt',
  initialState,
  reducers: {
    startAttempt(state, action) {
      state.quizId = action.payload._id;
      state.quizTitle = action.payload.title;
      state.questions = action.payload.questions;
      state.answers = {};
      state.currentIndex = 0;
      state.score = 0;
      state.completed = false;
    },
    selectAnswer(state, action) {
      state.answers[action.payload.questionId] = action.payload.optionIndex;
    },
    nextQuestion(state) {
      state.currentIndex = Math.min(state.currentIndex + 1, state.questions.length - 1);
    },
    previousQuestion(state) {
      state.currentIndex = Math.max(state.currentIndex - 1, 0);
    },
    goToQuestion(state, action) {
      state.currentIndex = action.payload;
    },
    finishAttempt(state) {
      state.score = state.questions.reduce(
        (score, question) =>
          score + (state.answers[question._id] === question.correctAnswerIndex ? 1 : 0),
        0
      );
      state.completed = true;
    },
    resetAttempt() {
      return initialState;
    }
  }
});

export const {
  finishAttempt,
  goToQuestion,
  nextQuestion,
  previousQuestion,
  resetAttempt,
  selectAnswer,
  startAttempt
} = quizAttemptSlice.actions;
export default quizAttemptSlice.reducer;
