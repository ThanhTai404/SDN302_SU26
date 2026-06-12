import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';

import { clearAuthError, signup } from '../features/auth/authSlice';

export default function SignupPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ username: '', password: '', confirmPassword: '' });
  const [localError, setLocalError] = useState('');

  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }
    setLocalError('');
    const result = await dispatch(signup({ username: form.username, password: form.password }));
    if (signup.fulfilled.match(result)) {
      navigate('/login', { state: { registered: true }, replace: true });
    }
  }

  return (
    <main className="auth-page auth-page-signup">
      <section className="auth-intro">
        <Link className="brand brand-dark" to="/login">
          <span className="brand-mark">S</span>
          <span>SimpleQuiz</span>
        </Link>
        <div>
          <span className="auth-kicker">Create your account</span>
          <h1>Your next quiz starts here.</h1>
          <p>Student accounts can browse available quizzes and receive an instant score.</p>
        </div>
      </section>

      <section className="auth-form-panel">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="mb-4">
            <span className="form-overline">New student</span>
            <h2>Create account</h2>
            <p>Choose a username and a password with at least six characters.</p>
          </div>
          {localError || error ? (
            <div className="alert alert-danger">{localError || error}</div>
          ) : null}

          <label className="form-label" htmlFor="signup-username">Username</label>
          <input
            id="signup-username"
            className="form-control form-control-lg mb-3"
            minLength="3"
            value={form.username}
            onChange={(event) => setForm({ ...form, username: event.target.value })}
            required
          />
          <label className="form-label" htmlFor="signup-password">Password</label>
          <input
            id="signup-password"
            type="password"
            className="form-control form-control-lg mb-3"
            minLength="6"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
          />
          <label className="form-label" htmlFor="confirm-password">Confirm password</label>
          <input
            id="confirm-password"
            type="password"
            className="form-control form-control-lg mb-4"
            minLength="6"
            value={form.confirmPassword}
            onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}
            required
          />
          <button className="btn btn-primary btn-lg w-100" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
          <p className="auth-switch">
            Already registered? <Link to="/login">Back to login</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
