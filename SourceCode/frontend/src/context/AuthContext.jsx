import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import api, { AUTH_STORAGE_KEY } from '../api/client.js';

const AuthContext = createContext(null);

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY));
  } catch {
    return null;
  }
}

/** Holds who is logged in (token, name, role) and keeps it in localStorage across page reloads. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSaved);

  const save = (data) => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
    setUser(data);
    return data;
  };

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    return save(data);
  }, []);

  const register = useCallback(async (fullName, email, password) => {
    const { data } = await api.post('/auth/register', { fullName, email, password });
    return save(data);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isLoggedIn: !!user, isAdmin: user?.role === 'ADMIN', login, register, logout }),
    [user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
