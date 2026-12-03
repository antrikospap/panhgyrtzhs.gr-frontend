import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { HOME_BY_ROLE, useAuth, useLogout } from '../auth.jsx';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { ROLE_LABELS, initial } from '../format.js';

function Avatar({ name }) {
  return (
    <span className="avatar" aria-hidden="true">
      {initial(name)}
    </span>
  );
}

/** Header for guests, users and anyone browsing the public pages. Sits over the hero on the home page. */
export function PublicLayout() {
  const { user } = useAuth();
  const logout = useLogout();
  const overHero = useLocation().pathname === '/';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!overHero) {
      setScrolled(false);
      return undefined;
    }
    const onScroll = () => {
      const hero = document.querySelector('.hero');
      const overWhite = hero ? hero.getBoundingClientRect().bottom <= 180 : window.scrollY > 400;
      setScrolled(overWhite);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [overHero]);

  return (
    <>
      <header className={`site-header ${overHero ? 'site-header--over' : ''} ${scrolled ? 'site-header--scrolled' : ''}`}>
        <div className="site-header__inner">
          <Logo />
          <nav className="site-header__nav" aria-label="Λογαριασμός">
            {user ? (
              <>
                <NavLink to={HOME_BY_ROLE[user.role]} className="site-header__who">
                  <Avatar name={user.username} />
                  <span>{user.username}</span>
                </NavLink>
                <button type="button" className="link-button" onClick={logout}>Αποσύνδεση</button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="site-header__link">Σύνδεση</NavLink>
                <NavLink to="/signup" className="btn btn--pill btn--small">Εγγραφή</NavLink>
              </>
            )}
          </nav>
        </div>
      </header>
      <Outlet />
    </>
  );
}

const USER_LINKS = [
  { to: '/', label: 'Αρχική', icon: 'home', end: true },
  { to: '/my-events', label: 'Οι εκδηλώσεις μου', icon: 'heart', end: true },
  { to: '/my-events/past', label: 'Παλιές Εκδηλώσεις', icon: 'calendar' },
  { to: '/account', label: 'Ο λογαριασμός μου', icon: 'user' },
];

/** Signed-in user area: header plus a side navigation (tabs on a phone). */
export function UserLayout() {
  const { user } = useAuth();
  const logout = useLogout();
  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <Logo />
          <nav className="site-header__nav" aria-label="Λογαριασμός">
            <span className="site-header__who">
              <Avatar name={user.username} />
              <span>{user.username}</span>
            </span>
            <button type="button" className="link-button" onClick={logout}>Αποσύνδεση</button>
          </nav>
        </div>
      </header>
      <div className="shell">
        <aside className="side">
          <div className="side__head">
            <strong>Πλοήγηση</strong>
            <span>Ο πίνακας ελέγχου σας</span>
          </div>
          <nav aria-label="Πλοήγηση χρήστη" className="side__nav">
            {USER_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className="side__link">
                <Icon name={link.icon} />
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="side__foot">
            <Avatar name={user.username} />
            <div>
              <strong>{user.username}</strong>
              <span>Προσωπικός λογαριασμός</span>
            </div>
          </div>
        </aside>
        <main className="shell__main">
          <Outlet />
        </main>
      </div>
    </>
  );
}

const PROVIDER_LINKS = [
  { to: '/provider', label: 'Dashboard', icon: 'grid', end: true },
  { to: '/provider/events', label: 'Οι εκδηλώσεις μου', icon: 'calendar' },
  { to: '/provider/new-event', label: 'Νέα Εκδήλωση', icon: 'plus' },
  { to: '/provider/account', label: 'Λογαριασμός', icon: 'user' },
];

/** Provider portal: navy bar with the portal navigation. */
export function ProviderLayout() {
  const { user } = useAuth();
  const logout = useLogout();
  return (
    <>
      <header className="portal-bar">
        <div className="portal-bar__inner">
          <Logo label="panhgyrtzhs.gr" />
          <span className="portal-bar__name">Πύλη Διοργανωτή</span>
          <nav className="portal-bar__nav" aria-label="Πύλη διοργανωτή">
            {PROVIDER_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className="portal-bar__link">
                <Icon name={link.icon} size={16} />
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="portal-bar__who">
            <Avatar name={user.username} />
            <span>{user.username}</span>
            <span className="chip">Business</span>
            <button type="button" className="icon-button" onClick={logout} aria-label="Αποσύνδεση">
              <Icon name="logout" />
            </button>
          </div>
        </div>
      </header>
      <main className="portal-main">
        <Outlet />
      </main>
    </>
  );
}

const ADMIN_LINKS = [
  { to: '/admin', label: 'Αιτήσεις Διοργανωτών', icon: 'file', end: true },
  { to: '/admin/events', label: 'Διαχείριση Εκδηλώσεων', icon: 'calendar' },
  { to: '/admin/users', label: 'Χρήστες & Διοργανωτές', icon: 'users' },
  { to: '/admin/account', label: 'Ο λογαριασμός μου', icon: 'lock' },
];

/** Admin portal: dark dashboard with a side navigation. */
export function AdminLayout() {
  const { user } = useAuth();
  const logout = useLogout();
  return (
    <div className="admin">
      <aside className="admin__side">
        <div className="admin__brand">
          <span className="admin__brand-icon"><Icon name="shield" /></span>
          <div>
            <strong>Admin Portal</strong>
            <span>Διαχείριση Συστήματος</span>
          </div>
        </div>
        <nav aria-label="Διαχείριση" className="admin__nav">
          {ADMIN_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className="admin__link">
              <Icon name={link.icon} />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin__foot">
          <span className="admin__who">{user.username} · {ROLE_LABELS[user.role]}</span>
          <button type="button" className="admin__link admin__logout" onClick={logout}>
            <Icon name="logout" />
            Αποσύνδεση
          </button>
        </div>
      </aside>
      <main className="admin__main">
        <Outlet />
      </main>
    </div>
  );
}
