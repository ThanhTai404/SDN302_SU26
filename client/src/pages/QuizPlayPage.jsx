import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useNavigate, useParams } from 'react-router-dom';

import AppShell from '../components/AppShell';
import LoadingScreen from '../components/LoadingScreen';
import {
  finishAttempt,
  goToQuestion,
  nextQuestion,
  previousQuestion,
  selectAnswer,
  startAttempt
} from '../features/quizAttempt/quizAttemptSlice';
import { fetchQuizzes } from '../features/quizzes/quizzesSlice';

export default function QuizPlayPage() {
  const { quizId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const attempt = useSelector((state) => state.quizAttempt);
  const quizzes = useSelector((state) => state.quizzes);

  useEffect(() => {
    if (attempt.quizId !== quizId && quizzes.items.length === 0) {
      dispatch(fetchQuizzes());
    }
  }, [attempt.quizId, dispatch, quizId, quizzes.items.length]);

  useEffect(() => {
    if (attempt.quizId !== quizId && quizzes.items.length > 0) {
      const quiz = quizzes.items.find((item) => item._id === quizId);
      if (quiz) dispatch(startAttempt(quiz));
    }
  }, [attempt.quizId, dispatch, quizId, quizzes.items]);

  if (quizzes.loading && attempt.quizId !== quizId) return <LoadingScreen />;
  if (attempt.quizId !== quizId || attempt.questions.length === 0) {
    if (quizzes.items.length > 0) return <Navigate to="/dashboard" replace />;
    return <LoadingScreen />;
  }

  const question = attempt.questions[attempt.currentIndex];
  const answeredCount = Object.keys(attempt.answers).length;
  const allAnswered = answeredCount === attempt.questions.length;
  const isLast = attempt.currentIndex === attempt.questions.length - 1;

  function handleFinish() {
    if (!allAnswered) return;
    dispatch(finishAttempt());
    navigate(`/quizzes/${quizId}/result`);
  }

  return (
    <AppShell title={attempt.quizTitle} description="Select one answer for every question.">
      <div className="attempt-layout">
        <aside className="question-index" aria-label="Quiz question navigation">
          <span className="form-overline">Progress</span>
          <strong>{answeredCount} of {attempt.questions.length} answered</strong>
          <div className="progress mt-3" role="progressbar">
            <div
              className="progress-bar"
              style={{ width: `${(answeredCount / attempt.questions.length) * 100}%` }}
            />
          </div>
          <div className="question-dots">
            {attempt.questions.map((item, index) => (
              <button
                key={item._id}
                className={[
                  'question-dot',
                  index === attempt.currentIndex ? 'active' : '',
                  attempt.answers[item._id] !== undefined ? 'answered' : ''
                ].join(' ')}
                onClick={() => dispatch(goToQuestion(index))}
                aria-label={`Go to question ${index + 1}`}
              >
                {attempt.answers[item._id] !== undefined ? <CheckCircle2 size={16} /> : index + 1}
              </button>
            ))}
          </div>
        </aside>

        <section className="question-panel">
          <div className="question-count">
            Question {attempt.currentIndex + 1} of {attempt.questions.length}
          </div>
          <h2>{question.text}</h2>

          <div className="option-list">
            {question.options.map((option, index) => (
              <label
                className={`option-row ${
                  attempt.answers[question._id] === index ? 'selected' : ''
                }`}
                key={`${question._id}-${index}`}
              >
                <input
                  type="radio"
                  name={question._id}
                  checked={attempt.answers[question._id] === index}
                  onChange={() =>
                    dispatch(selectAnswer({ questionId: question._id, optionIndex: index }))
                  }
                />
                <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                <span>{option}</span>
              </label>
            ))}
          </div>

          {!allAnswered && isLast ? (
            <div className="alert alert-warning mt-4">
              Answer all {attempt.questions.length} questions before finishing.
            </div>
          ) : null}

          <div className="attempt-actions">
            <button
              className="btn btn-outline-secondary"
              onClick={() => dispatch(previousQuestion())}
              disabled={attempt.currentIndex === 0}
            >
              <ArrowLeft size={17} /> Previous
            </button>
            {isLast ? (
              <button className="btn btn-success" onClick={handleFinish} disabled={!allAnswered}>
                Finish quiz <CheckCircle2 size={17} />
              </button>
            ) : (
              <button className="btn btn-primary" onClick={() => dispatch(nextQuestion())}>
                Next question <ArrowRight size={17} />
              </button>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
