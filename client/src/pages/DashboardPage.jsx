import { ArrowRight, CircleHelp, Clock3 } from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import AppShell from '../components/AppShell';
import EmptyState from '../components/EmptyState';
import LoadingScreen from '../components/LoadingScreen';
import { startAttempt } from '../features/quizAttempt/quizAttemptSlice';
import { fetchQuizzes } from '../features/quizzes/quizzesSlice';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading, error } = useSelector((state) => state.quizzes);

  useEffect(() => {
    dispatch(fetchQuizzes());
  }, [dispatch]);

  function handleStart(quiz) {
    dispatch(startAttempt(quiz));
    navigate(`/quizzes/${quiz._id}/play`);
  }

  return (
    <AppShell
      title="Available quizzes"
      description="Choose a quiz, answer every question and receive your result instantly."
    >
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {loading ? <LoadingScreen label="Loading quizzes..." /> : null}
      {!loading && items.length === 0 ? (
        <EmptyState
          title="No quizzes available"
          message="An administrator needs to create a quiz before you can start."
        />
      ) : null}

      <div className="quiz-grid">
        {items.map((quiz, index) => (
          <article className="quiz-card" key={quiz._id}>
            <div className="quiz-card-number">{String(index + 1).padStart(2, '0')}</div>
            <div className="quiz-card-body">
              <h2>{quiz.title}</h2>
              <p>{quiz.description || 'A SimpleQuiz knowledge check.'}</p>
              <div className="quiz-meta">
                <span>
                  <CircleHelp size={17} /> {quiz.questions.length}{' '}
                  {quiz.questions.length === 1 ? 'question' : 'questions'}
                </span>
                <span><Clock3 size={17} /> About {Math.max(2, quiz.questions.length)} min</span>
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => handleStart(quiz)}
              disabled={quiz.questions.length === 0}
            >
              {quiz.questions.length ? 'Start quiz' : 'No questions'}
              {quiz.questions.length ? <ArrowRight size={17} /> : null}
            </button>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
