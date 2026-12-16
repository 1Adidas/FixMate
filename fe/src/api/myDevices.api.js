import api from './client';

export const myDevicesApi = {
  getMyDevices: (params) => api.get('/my-devices', { params }),
  getMyDeviceById: (id) => api.get(`/my-devices/${id}`),
  addMyDevice: (data) => api.post('/my-devices', data),
  updateMyDevice: (id, data) => api.put(`/my-devices/${id}`, data),
  deleteMyDevice: (id) => api.delete(`/my-devices/${id}`),
};

export default myDevicesApi;
