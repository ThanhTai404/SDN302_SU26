import { configureStore } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import questionsReducer from '../features/questions/questionsSlice';
import quizAttemptReducer from '../features/quizAttempt/quizAttemptSlice';
import quizzesReducer from '../features/quizzes/quizzesSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    quizzes: quizzesReducer,
    questions: questionsReducer,
    quizAttempt: quizAttemptReducer
  }
});
