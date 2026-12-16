import api from './client';

export const rolesApi = {
  getRoles: () => api.get('/roles'),
  getRoleById: (id) => api.get(`/roles/${id}`),
  getPermissions: () => api.get('/permissions'),
  assignPermissions: (roleId, permissionIds) =>
    api.post(`/roles/${roleId}/permissions`, { permission_ids: permissionIds }),
};
