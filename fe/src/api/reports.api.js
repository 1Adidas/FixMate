import api from './client';

export const reportsApi = {
  getDashboard: () => api.get('/reports/dashboard'),
  getRevenue: (params) => api.get('/reports/revenue', { params }),
  getOrdersSummary: (params) => api.get('/reports/orders-summary', { params }),
  getTechniciansReport: (params) => api.get('/reports/technicians', { params }),
  getSystemLogs: (params) => api.get('/reports/system-logs', { params }),
};
