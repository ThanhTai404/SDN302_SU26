import { BookOpenCheck, LayoutDashboard, ListChecks, LogOut, ShieldCheck } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate } from 'react-router-dom';

import { logout } from '../features/auth/authSlice';

export default function AppShell({ children, title, description }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  function handleLogout() {
    dispatch(logout());
    navigate('/login');
  }

  const navItems = user.admin
    ? [
        { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
        { to: '/admin/quizzes', label: 'Manage Quizzes', icon: BookOpenCheck },
        { to: '/admin/questions', label: 'Manage Questions', icon: ListChecks }
      ]
    : [{ to: '/dashboard', label: 'Available Quizzes', icon: BookOpenCheck, end: true }];

  return (
    <div className="app-layout">
      <aside className="app-sidebar">
        <NavLink className="brand" to={user.admin ? '/admin' : '/dashboard'}>
          <span className="brand-mark">S</span>
          <span>SimpleQuiz</span>
        </NavLink>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="sidebar-link">
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className="user-avatar">{user.username.charAt(0).toUpperCase()}</div>
          <div className="flex-grow-1 overflow-hidden">
            <strong className="d-block text-truncate">{user.username}</strong>
            <span>{user.admin ? 'Administrator' : 'Student'}</span>
          </div>
          <button className="icon-button" onClick={handleLogout} aria-label="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="app-main">
        <header className="page-header">
          <div>
            <div className="eyebrow">
              {user.admin ? <ShieldCheck size={15} /> : <BookOpenCheck size={15} />}
              {user.admin ? 'Administration' : 'Learning dashboard'}
            </div>
            <h1>{title}</h1>
            {description ? <p>{description}</p> : null}
          </div>
          <button className="btn btn-outline-secondary d-lg-none" onClick={handleLogout}>
            Logout
          </button>
        </header>
        {children}
      </main>
    </div>
  );
}
