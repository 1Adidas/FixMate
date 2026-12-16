import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RootRedirector = () => {
  const { isAuthenticated, role, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role === 'Admin') return <Navigate to="/admin" replace />;
  if (role === 'Technician') return <Navigate to="/tech/tasks" replace />;
  return <Navigate to="/login" replace />;
};

export default RootRedirector;
