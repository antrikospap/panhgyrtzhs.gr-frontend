import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const ROLE_NAMES = { USER: 'χρήστη', PROVIDER: 'διοργανωτή', ADMIN: 'διαχειριστή' };

/** Sends guests to the login page and tells other roles which account this area needs. */
export default function RequireRole({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (user.role !== role) {
    return (
      <main className="narrow">
        <h1 className="title">Χρειάζεται λογαριασμός {ROLE_NAMES[role]}</h1>
        <p className="muted">
          Είσαι συνδεδεμένος ως {user.username}. Αποσυνδέσου και μπες με λογαριασμό {ROLE_NAMES[role]} για να δεις αυτή τη σελίδα.
        </p>
        <Link to="/" className="btn btn--outline">Πίσω στην αρχική</Link>
      </main>
    );
  }
  return children;
}
