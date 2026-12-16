import api from './client';

export const servicesApi = {
  getAll: (params) => api.get('/services', { params }),
  getById: (id) => api.get(`/services/${id}`),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`),
  getCategories: () => api.get('/categories/service'),
  getServiceCategories: () => api.get('/categories/service'),
  getDeviceCategories: () => api.get('/categories/device'),
  getBrands: () => api.get('/brands'),
};
