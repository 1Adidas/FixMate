import api from './client';

export const brandsApi = {
  // Brands
  getBrands: (params) => api.get('/brands', { params }),
  createBrand: (data) => api.post('/brands', data),
  updateBrand: (id, data) => api.put(`/brands/${id}`, data),
  deleteBrand: (id) => api.delete(`/brands/${id}`),

  // Device Categories
  getDeviceCategories: () => api.get('/categories/device'),
  createDeviceCategory: (data) => api.post('/categories/device', data),
  updateDeviceCategory: (id, data) => api.put(`/categories/device/${id}`, data),
  deleteDeviceCategory: (id) => api.delete(`/categories/device/${id}`),

  // Service Categories
  getServiceCategories: () => api.get('/categories/service'),
  createServiceCategory: (data) => api.post('/categories/service', data),
  updateServiceCategory: (id, data) => api.put(`/categories/service/${id}`, data),
  deleteServiceCategory: (id) => api.delete(`/categories/service/${id}`),
};
