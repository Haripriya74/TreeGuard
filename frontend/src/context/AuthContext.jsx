import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('treeguard_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('treeguard_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('treeguard_token');
      if (savedToken) {
        try {
          const profile = await authApi.getCurrentUser();
          setUser(profile);
          localStorage.setItem('treeguard_user', JSON.stringify(profile));
        } catch (err) {
          logout();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (username, password) => {
    const res = await authApi.login({ username, password });
    const { token: jwtToken, ...userData } = res;
    setToken(jwtToken);
    setUser(userData);
    localStorage.setItem('treeguard_token', jwtToken);
    localStorage.setItem('treeguard_user', JSON.stringify(userData));
    return userData;
  };

  const register = async (formData) => {
    return await authApi.register(formData);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('treeguard_token');
    localStorage.removeItem('treeguard_user');
  };

  const isAdmin = user?.role === 'ADMIN';
  const isCaretaker = user?.role === 'CARETAKER';

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAdmin, isCaretaker }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);