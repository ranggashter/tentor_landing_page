export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

export async function login(username: string, password: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) return false;
  const data = await res.json();
  if (data?.user) {
    sessionStorage.setItem('isAuthed', '1');
    sessionStorage.setItem('authUser', data.user);
    return true;
  }
  return false;
}

export async function logout() {
  await fetch(`${API_BASE}/api/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  sessionStorage.removeItem('isAuthed');
  sessionStorage.removeItem('authUser');
}

export async function isAuthenticatedServer(): Promise<boolean> {
  const res = await fetch(`${API_BASE}/api/me`, {
    method: 'GET',
    credentials: 'include',
  });
  if (!res.ok) return false;
  const data = await res.json();
  return !!data?.user;
}

export function isAuthenticated(): boolean {
  return sessionStorage.getItem('isAuthed') === '1';
}

export function getAuthedUser(): string | null {
  return sessionStorage.getItem('authUser');
}
