import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginPage from '../pages/auth/LoginPage';

const LoginGuard = () => {
  const { isAuthenticated, role, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated) {
    if (role === 'Admin') return <Navigate to="/admin" replace />;
    if (role === 'Technician') return <Navigate to="/tech/tasks" replace />;
  }
  return <LoginPage />;
};

export default LoginGuard;
