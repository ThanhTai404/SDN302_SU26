import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="not-found">
      <span className="display-1 fw-bold">404</span>
      <h1>Page not found</h1>
      <p>The SimpleQuiz page you requested does not exist.</p>
      <Link className="btn btn-primary" to="/login">Return to login</Link>
    </main>
  );
}
