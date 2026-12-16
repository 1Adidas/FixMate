import React from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2, ShieldAlert } from 'lucide-react';

export const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-slate-600">Đang khởi tạo hệ thống...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export const RoleGuard = ({ allowedRoles = [], fallbackPath = null }) => {
  const { role, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return null;
  }

  if (!allowedRoles.includes(role)) {
    // If explicit fallbackPath is supplied, auto-redirect immediately
    if (fallbackPath) {
      return <Navigate to={fallbackPath} replace />;
    }

    // Auto-redirect Technician attempting to access customer portal to tech tasks
    if (role === 'Technician') {
      return <Navigate to="/tech/tasks" replace />;
    }

    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="rounded-2xl bg-rose-50 p-4 text-rose-600 mb-4">
          <ShieldAlert className="h-12 w-12" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Truy cập bị từ chối (403)</h2>
        <p className="mt-2 text-sm text-slate-600 max-w-md">
          Tài khoản của bạn ({role}) không có quyền truy cập vào phân hệ này.
        </p>
        <button
          onClick={() => navigate(role === 'Admin' ? '/admin' : role === 'Technician' ? '/tech/tasks' : '/customer', { replace: true })}
          className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Trở về trang được cấp phép
        </button>
      </div>
    );
  }

  return <Outlet />;
};
