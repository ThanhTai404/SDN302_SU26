import { BookOpenCheck, CircleHelp } from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import AppShell from '../components/AppShell';
import { fetchQuestions } from '../features/questions/questionsSlice';
import { fetchQuizzes } from '../features/quizzes/quizzesSlice';

export default function AdminDashboardPage() {
  const dispatch = useDispatch();
  const quizzes = useSelector((state) => state.quizzes.items);
  const questions = useSelector((state) => state.questions.items);

  useEffect(() => {
    dispatch(fetchQuizzes());
    dispatch(fetchQuestions());
  }, [dispatch]);

  return (
    <AppShell
      title="Admin dashboard"
      description="Maintain the quiz catalog and the reusable question bank."
    >
      <div className="stat-grid">
        <article className="stat-card">
          <BookOpenCheck />
          <div><strong>{quizzes.length}</strong><span>Quizzes</span></div>
        </article>
        <article className="stat-card">
          <CircleHelp />
          <div><strong>{questions.length}</strong><span>Questions</span></div>
        </article>
      </div>

      <div className="admin-action-grid">
        <article>
          <span className="form-overline">Quiz catalog</span>
          <h2>Build complete quiz experiences</h2>
          <p>Create a quiz, describe it and select questions from the shared bank.</p>
          <Link className="btn btn-primary" to="/admin/quizzes">Manage Quizzes</Link>
        </article>
        <article>
          <span className="form-overline">Question bank</span>
          <h2>Keep every question accurate</h2>
          <p>Add options, keywords and the correct answer used for instant scoring.</p>
          <Link className="btn btn-outline-primary" to="/admin/questions">
            Manage Questions
          </Link>
        </article>
      </div>
    </AppShell>
  );
}
