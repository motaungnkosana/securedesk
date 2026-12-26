import { createContext, useContext, useEffect, useState } from 'react';
import { api, fetchCsrf } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(undefined); // undefined = loading
  const [loading, setLoading] = useState(true);

  // Restore session on first mount
  useEffect(() => {
    api.get('/auth/me')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    await fetchCsrf();
    const data = await api.post('/auth/login', { email, password });
    setUser(data);
    return data;
  }

  async function logout() {
    await api.post('/auth/logout');
    setUser(null);
  }

  const hasRole = (role) =>
    Array.isArray(user?.roles) && user.roles.includes(role);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
