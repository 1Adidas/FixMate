import api from './client';

export const customersApi = {
  getAll: (params) => api.get('/customers', { params }),
  getById: (id) => api.get(`/customers/${id}`),
  update: (id, data) => api.put(`/customers/${id}`, data),
  activate: (id) => api.patch(`/customers/${id}/activate`),
  deactivate: (id) => api.delete(`/customers/${id}`),
  getDevices: (customerId) => api.get(`/customers/${customerId}/devices`),
  createDevice: (customerId, data) => api.post(`/customers/${customerId}/devices`, data),
};
