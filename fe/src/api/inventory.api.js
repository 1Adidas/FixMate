import api from './client';

export const inventoryApi = {
  getAll: (params) => api.get('/spare-parts', { params }),
  getLowStock: () => api.get('/spare-parts/low-stock'),
  getById: (id) => api.get(`/spare-parts/${id}`),
  create: (data) => api.post('/spare-parts', data),
  update: (id, data) => api.put(`/spare-parts/${id}`, data),
  restock: (id, quantity, unitCost, notes) =>
    api.post(`/spare-parts/${id}/restock`, {
      quantity: Number(quantity),
      unit_cost: Number(unitCost),
      notes,
    }),
  updateStock: (id, stockQuantity) =>
    api.patch(`/spare-parts/${id}/stock`, { stock_quantity: Number(stockQuantity) }),
  delete: (id) => api.delete(`/spare-parts/${id}`),
};
