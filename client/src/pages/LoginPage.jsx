import { BookOpenCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';

import { clearAuthError, login } from '../features/auth/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user, loading, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ username: '', password: '' });

  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  if (token && user) {
    return <Navigate to={user.admin ? '/admin' : '/dashboard'} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await dispatch(login(form));
    if (login.fulfilled.match(result)) {
      const isAdmin = Boolean(result.payload.user?.admin);
      const requestedPath = location.state?.from?.pathname;
      const target =
        !isAdmin && requestedPath && !requestedPath.startsWith('/admin')
          ? requestedPath
          : isAdmin
            ? '/admin'
            : '/dashboard';
      navigate(target, { replace: true });
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-intro">
        <Link className="brand brand-dark" to="/login">
          <span className="brand-mark">S</span>
          <span>SimpleQuiz</span>
        </Link>
        <div>
          <span className="auth-kicker">Assignment 4</span>
          <h1>Learn, test and improve with every question.</h1>
          <p>
            A full-stack quiz experience built with Express, MongoDB, React and Redux.
          </p>
        </div>
        <div className="auth-feature">
          <BookOpenCheck size={24} />
          <span>Secure login, interactive quizzes and an admin question bank.</span>
        </div>
      </section>

      <section className="auth-form-panel">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="mb-4">
            <span className="form-overline">Welcome back</span>
            <h2>Login to SimpleQuiz</h2>
            <p>Use your student or administrator account.</p>
          </div>

          {location.state?.registered ? (
            <div className="alert alert-success">Account created. You can log in now.</div>
          ) : null}
          {error ? <div className="alert alert-danger">{error}</div> : null}

          <label className="form-label" htmlFor="username">Username</label>
          <input
            id="username"
            className="form-control form-control-lg mb-3"
            value={form.username}
            onChange={(event) => setForm({ ...form, username: event.target.value })}
            autoComplete="username"
            required
          />

          <label className="form-label" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className="form-control form-control-lg mb-4"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            autoComplete="current-password"
            required
          />

          <button className="btn btn-primary btn-lg w-100" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
          <p className="auth-switch">
            Do not have an account? <Link to="/signup">Create account</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
