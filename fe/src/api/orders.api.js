import api from './client';

export const ordersApi = {
  getOrders: (params) => api.get('/orders', { params }),
  getOrderById: (id) => api.get(`/orders/${id}`),
  getMyTasks: () => api.get('/orders/my-tasks'),
  createOrder: (data) => api.post('/orders', data),
  assignTechnician: (id, technicianId) =>
    api.post(`/orders/${id}/assign-technician`, { technician_id: technicianId }),
  updateStatus: (id, statusId, note) =>
    api.put(`/orders/${id}/status`, { status_id: statusId, note }),
  receiveDevice: (id, payload) =>
    api.post(`/orders/${id}/receive`, typeof payload === 'string' ? { note: payload } : (payload || {})),
  updateCostAndTime: (id, data) =>
    api.patch(`/orders/${id}/cost`, data),
  addItems: (id, data) =>
    api.post(`/orders/${id}/items`, data),
  removeService: (orderId, serviceId) =>
    api.delete(`/orders/${orderId}/services/${serviceId}`),
  removeSparePart: (orderId, partId) =>
    api.delete(`/orders/${orderId}/spare-parts/${partId}`),
  completeOrder: (id, data) =>
    api.post(`/orders/${id}/complete`, data),
  deliverOrder: (id, payload) =>
    api.post(`/orders/${id}/deliver`, typeof payload === 'string' ? { note: payload } : (payload || {})),
  cancelOrder: (id, payload) =>
    api.post(`/orders/${id}/cancel`, typeof payload === 'string' ? { reason: payload } : (payload || {})),
  getStatuses: () => api.get('/order-statuses'),
  getDeviceWarrantyHistory: (params) =>
    api.get('/orders/device-warranty-history', { params }),
  getMyPerformance: () =>
    api.get('/orders/my-performance'),
  getOrderHistory: (params) =>
    api.get('/orders/history', { params }),
  publicBooking: (data) =>
    api.post('/orders/public-booking', data),
  publicTrack: (params) =>
    api.get('/orders/public-track', { params }),
  getAiDispatchRecommendation: (id) =>
    api.get(`/orders/${id}/ai-dispatch`),
  aiDispatchOrder: (id, data = {}) =>
    api.post(`/orders/${id}/ai-dispatch`, data),
  confirmQuote: (id, data = {}) =>
    api.post(`/orders/${id}/confirm-quote`, data),
};


