// Fetch wrapper: attaches the access token and, on a 401, refreshes once and retries.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const store = {
  get: (k) => localStorage.getItem(k),
  set: (k, v) => localStorage.setItem(k, v),
  clear: () => ['accessToken', 'refreshToken', 'user'].forEach((k) => localStorage.removeItem(k)),
};
let refreshing = null; // single-flight so parallel 401s trigger one refresh

async function refreshTokens() {
  const refreshToken = store.get('refreshToken');
  if (!refreshToken) throw new Error('No session');
  const res = await fetch(`${BASE}/auth/refresh`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) throw new Error('Session expired');
  const data = await res.json();
  store.set('accessToken', data.accessToken);
  store.set('refreshToken', data.refreshToken);
}

export async function api(path, { method = 'GET', body, auth = true } = {}, retried = false) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && store.get('accessToken')) headers.Authorization = `Bearer ${store.get('accessToken')}`;
  const res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });

  if (res.status === 401 && auth && !retried && store.get('refreshToken')) {
    try {
      refreshing = refreshing || refreshTokens().finally(() => { refreshing = null; });
      await refreshing;
      return api(path, { method, body, auth }, true);
    } catch {
      store.clear();
      window.dispatchEvent(new Event('auth:logout'));
      throw new Error('Session expired. Please log in again.');
    }
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
export { store };
