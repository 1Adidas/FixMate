import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, Home } from 'lucide-react';
import Button from '../components/common/Button';

export const NotFoundPage = () => {
  const navigate = useNavigate();
  const { role, isAuthenticated } = useAuth();

  const handleGoHome = () => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (role === 'Admin') {
      navigate('/admin');
    } else if (role === 'Technician') {
      navigate('/tech/tasks');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen w-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h1 className="text-3xl font-black text-slate-900">404 - Không Tìm Thấy Trang</h1>
      <p className="text-sm text-slate-500 mt-2 max-w-md">
        Đường dẫn bạn yêu cầu không tồn tại hoặc bạn không có quyền truy cập.
      </p>
      <Button
        variant="primary"
        className="mt-6"
        icon={Home}
        onClick={handleGoHome}
      >
        Về Trang Chủ Phù Hợp
      </Button>
    </div>
  );
};

export default NotFoundPage;
