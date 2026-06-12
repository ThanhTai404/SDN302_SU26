import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import AppShell from '../components/AppShell';
import EmptyState from '../components/EmptyState';
import { fetchQuestions } from '../features/questions/questionsSlice';
import {
  createQuiz,
  deleteQuiz,
  fetchQuizzes,
  updateQuiz
} from '../features/quizzes/quizzesSlice';

const emptyForm = { title: '', description: '', questions: [] };

export default function AdminQuizzesPage() {
  const dispatch = useDispatch();
  const quizzes = useSelector((state) => state.quizzes);
  const questions = useSelector((state) => state.questions.items);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    dispatch(fetchQuizzes());
    dispatch(fetchQuestions());
  }, [dispatch]);

  function openCreate() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(quiz) {
    setEditingId(quiz._id);
    setForm({
      title: quiz.title,
      description: quiz.description || '',
      questions: quiz.questions.map((question) => question._id)
    });
    setShowForm(true);
  }

  function toggleQuestion(id) {
    setForm((current) => ({
      ...current,
      questions: current.questions.includes(id)
        ? current.questions.filter((questionId) => questionId !== id)
        : [...current.questions, id]
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      questions: form.questions
    };
    const action = editingId ? updateQuiz({ id: editingId, payload }) : createQuiz(payload);
    const result = await dispatch(action);
    if (createQuiz.fulfilled.match(result) || updateQuiz.fulfilled.match(result)) {
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
    }
  }

  function handleDelete(quiz) {
    if (window.confirm(`Delete quiz "${quiz.title}"? Questions will remain in the bank.`)) {
      dispatch(deleteQuiz(quiz._id));
    }
  }

  return (
    <AppShell
      title="Manage Quizzes"
      description="Create quiz collections and attach questions from the shared bank."
    >
      <div className="toolbar">
        <div>
          <strong>{quizzes.items.length} quizzes</strong>
          <span>Questions can be reused across multiple quizzes.</span>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={17} /> Add Quiz
        </button>
      </div>

      {quizzes.error ? <div className="alert alert-danger">{quizzes.error}</div> : null}

      {showForm ? (
        <form className="editor-panel" onSubmit={handleSubmit}>
          <div className="editor-heading">
            <div>
              <span className="form-overline">{editingId ? 'Update collection' : 'New collection'}</span>
              <h2>{editingId ? 'Edit quiz' : 'Add quiz'}</h2>
            </div>
            <button type="button" className="icon-button" onClick={() => setShowForm(false)}>
              <X />
            </button>
          </div>
          <div className="row g-3">
            <div className="col-md-5">
              <label className="form-label" htmlFor="quiz-title">Quiz title</label>
              <input
                id="quiz-title"
                className="form-control"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                required
              />
            </div>
            <div className="col-md-7">
              <label className="form-label" htmlFor="quiz-description">Description</label>
              <input
                id="quiz-description"
                className="form-control"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
            </div>
          </div>
          <fieldset className="question-picker">
            <legend>Select questions</legend>
            {questions.length === 0 ? (
              <p className="text-secondary mb-0">Create questions before building a quiz.</p>
            ) : (
              questions.map((question) => (
                <label key={question._id}>
                  <input
                    type="checkbox"
                    checked={form.questions.includes(question._id)}
                    onChange={() => toggleQuestion(question._id)}
                  />
                  <span>{question.text}</span>
                </label>
              ))
            )}
          </fieldset>
          <div className="editor-actions">
            <button type="button" className="btn btn-outline-secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" disabled={quizzes.saving}>
              {quizzes.saving ? 'Saving...' : editingId ? 'Save changes' : 'Add Quiz'}
            </button>
          </div>
        </form>
      ) : null}

      {!quizzes.loading && quizzes.items.length === 0 ? (
        <EmptyState title="No quizzes yet" message="Create a quiz and attach questions to it." />
      ) : null}

      <div className="management-list">
        {quizzes.items.map((quiz) => (
          <article className="management-row quiz-management-row" key={quiz._id}>
            <div className="management-content">
              <span className="form-overline">
                {quiz.questions.length} {quiz.questions.length === 1 ? 'question' : 'questions'}
              </span>
              <h2>{quiz.title}</h2>
              <p>{quiz.description || 'No description provided.'}</p>
              <div className="quiz-question-preview">
                {quiz.questions.slice(0, 3).map((question) => (
                  <span key={question._id}>{question.text}</span>
                ))}
                {quiz.questions.length > 3 ? <span>+{quiz.questions.length - 3} more</span> : null}
              </div>
            </div>
            <div className="row-actions">
              <button className="btn btn-sm btn-outline-primary" onClick={() => openEdit(quiz)}>
                <Pencil size={15} /> Edit
              </button>
              <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(quiz)}>
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
