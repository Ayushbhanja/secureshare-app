import apiClient from './apiClient';

export const adminService = {
  async listUsers(params = {}) {
    const { data } = await apiClient.get('/admin/users', { params });
    return {
      items: data.data,
      meta: data.meta,
    };
  },

  async updateUserStatus(userId, status) {
    const { data } = await apiClient.patch(`/admin/users/${userId}/status`, { status });
    return data.data.user;
  },

  async updateUserRole(userId, role) {
    const { data } = await apiClient.patch(`/admin/users/${userId}/role`, { role });
    return data.data.user;
  },

  async listEvents(params = {}) {
    const { data } = await apiClient.get('/admin/events', { params });
    return {
      items: data.data,
      meta: data.meta,
    };
  },

  async updateEventResolution(eventId, payload) {
    const { data } = await apiClient.patch(`/admin/events/${eventId}`, payload);
    return data.data;
  },

  async updatePolicy(payload) {
    const { data } = await apiClient.patch('/admin/policy', payload);
    return data.data;
  },
};
