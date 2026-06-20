import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('propspace_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('propspace_token', data.token);
    localStorage.setItem('propspace_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const register = async (username, email, password, name) => {
    const { data } = await api.post('/auth/register', { username, email, password, name });
    localStorage.setItem('propspace_token', data.token);
    localStorage.setItem('propspace_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const logout = useCallback(() => {
    localStorage.removeItem('propspace_token');
    localStorage.removeItem('propspace_user');
    setUser(null);
  }, []);

  const updateUserLocally = (updatedUser) => {
    const merged = { ...user, ...updatedUser };
    localStorage.setItem('propspace_user', JSON.stringify(merged));
    setUser(merged);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUserLocally }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
