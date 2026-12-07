import apiClient from './apiClient';

export const settingsService = {
  async getPolicy() {
    const { data } = await apiClient.get('/settings/policy');
    return data.data;
  },

  async updateProfile(payload) {
    const { data } = await apiClient.patch('/settings/profile', payload);
    return data.data.user;
  },
};
