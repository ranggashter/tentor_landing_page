import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { isAuthenticated as checkAuth, login as authLogin, logout as authLogout, getAuthedUser } from './auth';

export type AuthContextType = {
  isAuthed: boolean;
  user: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthed, setIsAuthed] = useState<boolean>(checkAuth());
  const [user, setUser] = useState<string | null>(getAuthedUser());

  useEffect(() => {
    const handler = () => {
      setIsAuthed(checkAuth());
      setUser(getAuthedUser());
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const login = async (username: string, password: string) => {
    const ok = await authLogin(username, password);
    if (ok) {
      setIsAuthed(true);
      setUser(username);
    }
    return ok;
  };

  const logout = () => {
    authLogout();
    setIsAuthed(false);
    setUser(null);
  };

  const value = useMemo(() => ({ isAuthed, user, login, logout }), [isAuthed, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
