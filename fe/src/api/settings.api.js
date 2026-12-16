import api from './client';

export const settingsApi = {
  // Lấy cấu hình công khai cho khách (Header, Footer, Landing)
  getPublic: () => api.get('/settings/public'),

  // Admin lấy danh sách toàn bộ cấu hình
  getAll: () => api.get('/settings'),

  // Admin cập nhật cấu hình { [key]: value }
  update: (data) => api.put('/settings', data),
};

export default settingsApi;
