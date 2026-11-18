import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Bunting from './Bunting.jsx';

const ROLE_LINKS = {
  USER: { to: '/my-events', label: 'Τα πανηγύρια μου' },
  PROVIDER: { to: '/provider', label: 'Νέο event' },
  ADMIN: { to: '/admin', label: 'Εγκρίσεις' },
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const roleLink = user && ROLE_LINKS[user.role];

  async function handleLogout() {
    // Leave the page first: on a protected page, clearing the user would bounce to the login form.
    navigate('/');
    await logout().catch(() => {});
  }

  return (
    <>
      <header className="masthead">
        <div className="masthead__inner">
          <NavLink to="/" className="wordmark">Πανηγυρτζής</NavLink>
          <nav className="nav" aria-label="Κύρια πλοήγηση">
            <NavLink to="/" end className="nav__link">Αναζήτηση</NavLink>
            {roleLink && <NavLink to={roleLink.to} className="nav__link">{roleLink.label}</NavLink>}
          </nav>
          <div className="account">
            {user ? (
              <>
                <span className="account__name">{user.username}</span>
                <button type="button" className="btn btn--quiet btn--small" onClick={handleLogout}>Αποσύνδεση</button>
              </>
            ) : (
              <NavLink to="/login" className="btn btn--small">Σύνδεση</NavLink>
            )}
          </div>
        </div>
        <Bunting />
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
