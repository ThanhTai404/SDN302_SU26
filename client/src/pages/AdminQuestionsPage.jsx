import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import AppShell from '../components/AppShell';
import EmptyState from '../components/EmptyState';
import {
  createQuestion,
  deleteQuestion,
  fetchQuestions,
  updateQuestion
} from '../features/questions/questionsSlice';
import { fetchQuizzes } from '../features/quizzes/quizzesSlice';

const emptyForm = {
  text: '',
  options: ['', '', '', ''],
  keywords: '',
  correctAnswerIndex: 0
};

export default function AdminQuestionsPage() {
  const dispatch = useDispatch();
  const { items, loading, saving, error } = useSelector((state) => state.questions);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    dispatch(fetchQuestions());
  }, [dispatch]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(question) {
    setEditingId(question._id);
    setForm({
      text: question.text,
      options: [...question.options, '', '', '', ''].slice(0, 4),
      keywords: (question.keywords || []).join(', '),
      correctAnswerIndex: question.correctAnswerIndex
    });
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const options = form.options.map((option) => option.trim()).filter(Boolean);
    const payload = {
      text: form.text.trim(),
      options,
      keywords: form.keywords.split(',').map((keyword) => keyword.trim()).filter(Boolean),
      correctAnswerIndex: Number(form.correctAnswerIndex)
    };
    const action = editingId
      ? updateQuestion({ id: editingId, payload })
      : createQuestion(payload);
    const result = await dispatch(action);
    if (createQuestion.fulfilled.match(result) || updateQuestion.fulfilled.match(result)) {
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      dispatch(fetchQuizzes());
    }
  }

  async function handleDelete(question) {
    if (!window.confirm(`Delete "${question.text}"? It will also be removed from quizzes.`)) {
      return;
    }
    const result = await dispatch(deleteQuestion(question._id));
    if (deleteQuestion.fulfilled.match(result)) dispatch(fetchQuizzes());
  }

  return (
    <AppShell
      title="Manage Questions"
      description="Create reusable questions with valid options and one correct answer."
    >
      <div className="toolbar">
        <div>
          <strong>{items.length} questions</strong>
          <span>Newest questions appear first.</span>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={17} /> Add Question
        </button>
      </div>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      {showForm ? (
        <form className="editor-panel" onSubmit={handleSubmit}>
          <div className="editor-heading">
            <div>
              <span className="form-overline">{editingId ? 'Update record' : 'New record'}</span>
              <h2>{editingId ? 'Edit question' : 'Add question'}</h2>
            </div>
            <button type="button" className="icon-button" onClick={() => setShowForm(false)}>
              <X />
            </button>
          </div>
          <label className="form-label" htmlFor="question-text">Question text</label>
          <textarea
            id="question-text"
            className="form-control mb-3"
            rows="2"
            value={form.text}
            onChange={(event) => setForm({ ...form, text: event.target.value })}
            required
          />
          <div className="row g-3">
            {form.options.map((option, index) => (
              <div className="col-md-6" key={index}>
                <label className="form-label" htmlFor={`question-option-${index}`}>
                  Option {index + 1}
                </label>
                <input
                  id={`question-option-${index}`}
                  className="form-control"
                  value={option}
                  onChange={(event) => {
                    const options = [...form.options];
                    options[index] = event.target.value;
                    setForm({ ...form, options });
                  }}
                  required={index < 2}
                />
              </div>
            ))}
          </div>
          <div className="row g-3 mt-1">
            <div className="col-md-8">
              <label className="form-label" htmlFor="question-keywords">
                Keywords, separated by commas
              </label>
              <input
                id="question-keywords"
                className="form-control"
                value={form.keywords}
                onChange={(event) => setForm({ ...form, keywords: event.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="question-correct-option">
                Correct option
              </label>
              <select
                id="question-correct-option"
                className="form-select"
                value={form.correctAnswerIndex}
                onChange={(event) =>
                  setForm({ ...form, correctAnswerIndex: Number(event.target.value) })
                }
              >
                {form.options.map((_, index) => (
                  <option value={index} key={index}>Option {index + 1}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="editor-actions">
            <button type="button" className="btn btn-outline-secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add Question'}
            </button>
          </div>
        </form>
      ) : null}

      {!loading && items.length === 0 ? (
        <EmptyState title="No questions yet" message="Add the first question to begin your bank." />
      ) : null}

      <div className="management-list">
        {items.map((question) => (
          <article className="management-row" key={question._id}>
            <div className="management-content">
              <h2>{question.text}</h2>
              <ol className="compact-options">
                {question.options.map((option, index) => (
                  <li className={index === question.correctAnswerIndex ? 'correct-option' : ''} key={index}>
                    {option}
                  </li>
                ))}
              </ol>
              <div className="keyword-list">
                {(question.keywords || []).map((keyword) => <span key={keyword}>{keyword}</span>)}
              </div>
            </div>
            <div className="row-actions">
              <button className="btn btn-sm btn-outline-primary" onClick={() => openEdit(question)}>
                <Pencil size={15} /> Edit
              </button>
              <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(question)}>
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
