import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { authApi } from '../api/auth.api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = sessionStorage.getItem('repair_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => {
    try {
      return sessionStorage.getItem('repair_token') || null;
    } catch {
      return null;
    }
  });

  // Fast synchronous hydration: If we already have token & user in sessionStorage, don't block
  const [loading, setLoading] = useState(() => {
    try {
      const storedToken = sessionStorage.getItem('repair_token');
      const storedUser = sessionStorage.getItem('repair_user');
      if (!storedToken) return false;
      if (storedToken && storedUser) return false;
      return true;
    } catch {
      return false;
    }
  });

  const getRoleName = useCallback((u) => {
    if (!u) return null;
    if (u.role?.role_name) return u.role.role_name;
    if (u.Role?.role_name) return u.Role.role_name;
    if (u.Role?.name) return u.Role.name;
    if (u.role_name) return u.role_name;
    if (u.role?.name) return u.role.name;
    if (u.role_id === 1) return 'Admin';
    if (u.role_id === 2) return 'Technician';
    if (u.role_id === 3) return 'Customer';
    return null;
  }, []);

  const role = useMemo(() => getRoleName(user), [user, getRoleName]);
  const isAdmin = role === 'Admin';
  const isTechnician = role === 'Technician';
  const isAuthenticated = !!token && !!user;

  // Background token verification (stale-while-revalidate, non-blocking)
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = sessionStorage.getItem('repair_token');
      if (storedToken) {
        try {
          const res = await authApi.getProfile();
          if (res?.data) {
            setUser(res.data);
            sessionStorage.setItem('repair_user', JSON.stringify(res.data));
          }
        } catch (err) {
          if (err.response?.status === 401 || err.response?.status === 403) {
            console.warn('Phiên đăng nhập hết hạn:', err.message);
            sessionStorage.removeItem('repair_token');
            sessionStorage.removeItem('repair_user');
            setUser(null);
            setToken(null);
          }
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  // Lắng nghe sự kiện 401 từ axios interceptor để đồng bộ đăng xuất ngay
  useEffect(() => {
    const handleForceLogout = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener('auth:logout', handleForceLogout);
    return () => window.removeEventListener('auth:logout', handleForceLogout);
  }, []);

  const updateToken = useCallback((newToken) => {
    if (!newToken) return;
    sessionStorage.setItem('repair_token', newToken);
    setToken(newToken);
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login(email, password);
    const data = res.data;
    const accessToken = data.accessToken || data.token;
    const userData = data.user;

    setToken(accessToken);
    setUser(userData);
    sessionStorage.setItem('repair_token', accessToken);
    sessionStorage.setItem('repair_user', JSON.stringify(userData));

    return { user: userData, role: getRoleName(userData) };
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {}
    sessionStorage.removeItem('repair_token');
    sessionStorage.removeItem('repair_user');
    setUser(null);
    setToken(null);
    window.location.href = '/login';
  };

  const refreshUser = async () => {
    try {
      const res = await authApi.getProfile();
      if (res?.data) {
        setUser(res.data);
        sessionStorage.setItem('repair_user', JSON.stringify(res.data));
      }
    } catch (err) {
      console.error('Không thể làm mới profile:', err);
    }
  };

  const contextValue = useMemo(
    () => ({
      user,
      token,
      role,
      isAdmin,
      isTechnician,
      isAuthenticated,
      loading,
      login,
      logout,
      refreshUser,
      updateToken,
    }),
    [user, token, role, isAdmin, isTechnician, isAuthenticated, loading, updateToken]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
