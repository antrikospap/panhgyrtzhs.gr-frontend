import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const ROLE_NAMES = { USER: 'χρήστη', PROVIDER: 'διοργανωτή', ADMIN: 'διαχειριστή' };

/** Sends guests to the login page and tells other roles which account this page needs. */
export default function RequireRole({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (user.role !== role) {
    return (
      <section className="empty">
        <h1 className="page-title">Χρειάζεται λογαριασμός {ROLE_NAMES[role]}</h1>
        <p>Είσαι συνδεδεμένος ως {user.username}. Αποσυνδέσου και μπες με λογαριασμό {ROLE_NAMES[role]} για να δεις αυτή τη σελίδα.</p>
        <Link to="/" className="btn btn--quiet">Πίσω στην αναζήτηση</Link>
      </section>
    );
  }
  return children;
}
