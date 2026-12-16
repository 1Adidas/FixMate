import api from './client';

export const uploadApi = {
  // Upload generic file (image/document)
  uploadSingle: (file, folder = 'orders') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    return api.post('/upload/single', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Upload multiple files
  uploadMultiple: (files, folder = 'orders') => {
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append('files', f));
    formData.append('folder', folder);
    return api.post('/upload/multiple', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Upload avatar
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post('/upload/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Upload spare part image
  uploadPartImage: (partId, file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post(`/upload/spare-parts/${partId}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Add attachment to repair order
  addOrderAttachment: (orderId, file, fileType = 'before_repair', caption = '') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('file_type', fileType);
    if (caption) formData.append('caption', caption);
    return api.post(`/orders/${orderId}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Get order attachments
  getOrderAttachments: (orderId) => api.get(`/orders/${orderId}/attachments`),

  // Delete attachment
  deleteOrderAttachment: (orderId, attachmentId) =>
    api.delete(`/orders/${orderId}/attachments/${attachmentId}`),
};

export default uploadApi;
