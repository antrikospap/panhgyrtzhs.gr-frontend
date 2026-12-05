import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError, setSessionExpiredHandler } from './api.js';

const STORAGE_KEY = 'panhgyrtzhs.user';
const AuthContext = createContext(null);

/** Where each role lands after logging in. */
export const HOME_BY_ROLE = { USER: '/my-events', PROVIDER: '/provider', ADMIN: '/admin' };

const VALID_ROLES = new Set(['USER', 'PROVIDER', 'ADMIN']);

function readStoredUser() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (
      parsed &&
      typeof parsed === 'object' &&
      (typeof parsed.id === 'number' || typeof parsed.id === 'string') &&
      typeof parsed.username === 'string' &&
      VALID_ROLES.has(parsed.role)
    ) {
      return parsed;
    }
    localStorage.removeItem(STORAGE_KEY);
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const save = useCallback((next) => {
    setUser(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage blocked (private mode): the session still works for this tab.
    }
  }, []);

  useEffect(() => setSessionExpiredHandler(() => save(null)), [save]);

  const login = useCallback(
    async (identifier, password) => {
      const value = identifier.trim();
      const field = value.includes('@') ? 'email' : 'username';
      // POST /login answers 303 to the role's landing page; fetch follows it with the new session cookie,
      // so the data here is that page: the account itself (USER) or { profile } (PROVIDER, ADMIN).
      const data = await api('/login', { method: 'POST', body: { [field]: value, password } });
      const profile = data?.profile ?? data;
      if (!profile?.id || !profile?.role) {
        throw new ApiError('Η σύνδεση έγινε, αλλά δεν φάνηκαν τα στοιχεία του λογαριασμού. Δοκίμασε ξανά.', 0);
      }
      const next = { id: profile.id, username: profile.username, role: profile.role };
      save(next);
      return next;
    },
    [save],
  );

  const logout = useCallback(async () => {
    try {
      await api('/logout', { method: 'POST' });
    } finally {
      save(null);
    }
  }, [save]);

  /** Forgets the user locally when the backend already ended the session (e.g. after deleting the account). */
  const forgetUser = useCallback(() => save(null), [save]);

  /** Updates fields of the stored user after the backend changed them (e.g. a new username). */
  const updateUser = useCallback(
    (changes) => {
      if (user) save({ ...user, ...changes });
    },
    [user, save],
  );

  const value = useMemo(
    () => ({ user, login, logout, forgetUser, updateUser }),
    [user, login, logout, forgetUser, updateUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

/** Logs this device out and goes to the home page. */
export function useLogout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return async () => {
    // Leave first: on a protected page, clearing the user would bounce to the login form.
    navigate('/');
    await logout().catch(() => {});
  };
}
