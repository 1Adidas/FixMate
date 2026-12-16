import api from './client';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (email, password) => api.post('/auth/login', { email, password }),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (current_password, new_password, confirm_password) =>
    api.post('/auth/change-password', {
      current_password,
      new_password,
      confirm_password: confirm_password || new_password,
    }),
  logout: () => api.post('/auth/logout').catch(() => {}),
};
