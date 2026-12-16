import api from './client';

export const usersApi = {
  getAll: (params) => api.get('/users', { params }),
  getTechnicians: () => api.get('/users/technicians'),
  getTechnicianWorkload: () => api.get('/users/technicians/workload'),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  resetPassword: (id, newPassword) =>
    api.post(`/users/${id}/reset-password`, { new_password: newPassword }),
};
