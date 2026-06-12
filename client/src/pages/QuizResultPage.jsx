import { Check, RefreshCcw, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useNavigate, useParams } from 'react-router-dom';

import AppShell from '../components/AppShell';
import { startAttempt } from '../features/quizAttempt/quizAttemptSlice';

export default function QuizResultPage() {
  const { quizId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const attempt = useSelector((state) => state.quizAttempt);

  if (!attempt.completed || attempt.quizId !== quizId) {
    return <Navigate to="/dashboard" replace />;
  }

  const percentage = Math.round((attempt.score / attempt.questions.length) * 100);

  function restart() {
    dispatch(
      startAttempt({
        _id: attempt.quizId,
        title: attempt.quizTitle,
        questions: attempt.questions
      })
    );
    navigate(`/quizzes/${quizId}/play`);
  }

  return (
    <AppShell title="Quiz completed" description={attempt.quizTitle}>
      <section className="result-summary">
        <div className="score-ring" style={{ '--score': `${percentage * 3.6}deg` }}>
          <div>
            <strong>{percentage}%</strong>
            <span>Your score</span>
          </div>
        </div>
        <div>
          <span className="form-overline">Final result</span>
          <h2>{attempt.score} correct out of {attempt.questions.length}</h2>
          <p>
            {percentage >= 70
              ? 'Great work. Review the answers below to reinforce what you know.'
              : 'Keep practicing. The answer review below shows where to focus next.'}
          </p>
          <div className="d-flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={restart}>
              <RefreshCcw size={17} /> Restart quiz
            </button>
            <button className="btn btn-outline-secondary" onClick={() => navigate('/dashboard')}>
              Back to quizzes
            </button>
          </div>
        </div>
      </section>

      <section className="answer-review">
        <h2>Answer review</h2>
        {attempt.questions.map((question, index) => {
          const answer = attempt.answers[question._id];
          const correct = answer === question.correctAnswerIndex;
          return (
            <article className={`review-row ${correct ? 'correct' : 'incorrect'}`} key={question._id}>
              <span className="review-icon">{correct ? <Check /> : <X />}</span>
              <div>
                <span className="form-overline">Question {index + 1}</span>
                <h3>{question.text}</h3>
                <p>Your answer: <strong>{question.options[answer]}</strong></p>
                {!correct ? (
                  <p>Correct answer: <strong>{question.options[question.correctAnswerIndex]}</strong></p>
                ) : null}
              </div>
            </article>
          );
        })}
      </section>
    </AppShell>
  );
}
