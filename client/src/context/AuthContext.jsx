import React, { createContext, useContext, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('scrapless_user') || 'null');
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('scrapless_token')));

  useEffect(() => {
    const token = localStorage.getItem('scrapless_token');
    if (!token) {
      setLoading(false);
      return;
    }
    axiosClient
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('scrapless_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        localStorage.removeItem('scrapless_token');
        localStorage.removeItem('scrapless_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await axiosClient.post('/auth/login', { email, password });
    localStorage.setItem('scrapless_token', res.data.token);
    localStorage.setItem('scrapless_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (name, email, password) => {
    const res = await axiosClient.post('/auth/register', { name, email, password });
    localStorage.setItem('scrapless_token', res.data.token);
    localStorage.setItem('scrapless_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('scrapless_token');
    localStorage.removeItem('scrapless_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
