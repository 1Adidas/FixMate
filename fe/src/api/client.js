import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
export const API_BASE_URL = rawApiUrl
  ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`)
  : (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/i, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Gắn Token tự động vào header cho mọi request
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('repair_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Xử lý response tập trung
api.interceptors.response.use(
  (response) => {
    // Trả về thẳng data payload (thường là { status: 'success', data: ... })
    return response.data;
  },
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    if (error.response && error.response.status === 401) {
      // Token hết hạn hoặc không hợp lệ -> dispatch event để AuthContext xử lý
      // Dùng custom event thay vì window.location.href để tránh full page reload
      const currentPath = window.location.pathname;
      if (currentPath !== '/login') {
        sessionStorage.removeItem('repair_token');
        sessionStorage.removeItem('repair_user');
        window.dispatchEvent(new CustomEvent('auth:logout'));
      }
    }
    
    // Chuẩn hóa thông điệp lỗi cho UI dễ hiển thị (ưu tiên thông báo chi tiết theo trường nếu có)
    const firstFieldMsg =
      error.response?.data?.errors?.[0]?.message ||
      (Array.isArray(error.response?.data?.data) ? error.response.data.data[0]?.message : null);
    const serverMsg = error.response?.data?.message;
    const message =
      (serverMsg && firstFieldMsg && !serverMsg.includes(firstFieldMsg)
        ? `${serverMsg}: ${firstFieldMsg}`
        : serverMsg) ||
      firstFieldMsg ||
      error.message ||
      'Đã có lỗi xảy ra. Vui lòng thử lại.';
    
    return Promise.reject(new Error(message));
  }
);

export default api;
