import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, ApiError, setSessionExpiredHandler } from './api.js';

const STORAGE_KEY = 'panhgyrtzhs.user';
const AuthContext = createContext(null);

/** Where each role lands after logging in. */
export const HOME_BY_ROLE = { USER: '/my-events', PROVIDER: '/provider', ADMIN: '/admin' };

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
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

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
