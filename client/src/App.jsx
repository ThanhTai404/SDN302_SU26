import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Route, Routes } from 'react-router-dom';

import AdminRoute from './components/AdminRoute';
import ProtectedRoute from './components/ProtectedRoute';
import { restoreSession } from './features/auth/authSlice';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminQuestionsPage from './pages/AdminQuestionsPage';
import AdminQuizzesPage from './pages/AdminQuizzesPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import QuizPlayPage from './pages/QuizPlayPage';
import QuizResultPage from './pages/QuizResultPage';
import SignupPage from './pages/SignupPage';

export default function App() {
  const dispatch = useDispatch();
  const { token, restored } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && !restored) dispatch(restoreSession());
  }, [dispatch, restored, token]);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/quizzes/:quizId/play" element={<QuizPlayPage />} />
        <Route path="/quizzes/:quizId/result" element={<QuizResultPage />} />
      </Route>

      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/quizzes" element={<AdminQuizzesPage />} />
        <Route path="/admin/questions" element={<AdminQuestionsPage />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
