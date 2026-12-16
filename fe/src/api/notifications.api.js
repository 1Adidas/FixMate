import api from './client';

export const notificationsApi = {
  getNotifications: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  getNotificationById: (id) => api.get(`/notifications/${id}`),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
  sendTestNotification: (data) => api.post('/notifications/test', data),
  createSupportRequest: (data) => api.post('/notifications/support-request', data),
};

export default notificationsApi;
