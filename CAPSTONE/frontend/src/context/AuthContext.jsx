import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, store } from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(store.get('user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(!!store.get('accessToken'));

  const saveSession = (data) => {
    store.set('accessToken', data.accessToken);
    store.set('refreshToken', data.refreshToken);
    store.set('user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const login = async (email, password) =>
    saveSession(await api('/auth/login', { method: 'POST', body: { email, password }, auth: false }));
  const register = async (form) =>
    saveSession(await api('/auth/register', { method: 'POST', body: form, auth: false }));
  const logout = useCallback(async () => {
    try { await api('/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    store.clear(); setUser(null);
  }, []);

  // Validate the stored session on first load
  useEffect(() => {
    if (!store.get('accessToken')) return;
    api('/auth/me').then(({ user: u }) => {
      const pub = { id: u._id, name: u.name, email: u.email, role: u.role };
      store.set('user', JSON.stringify(pub)); setUser(pub);
    }).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  // api.js fires this when refresh fails
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, []);

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
