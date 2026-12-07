import apiClient from './apiClient';

export const dashboardService = {
  async getSummary(params = {}) {
    const { data } = await apiClient.get('/dashboard/summary', { params });
    return data.data;
  },

  async getTrends(params = {}) {
    const { data } = await apiClient.get('/dashboard/trends', { params });
    return data.data;
  },

  async getCategories(params = {}) {
    const { data } = await apiClient.get('/dashboard/categories', { params });
    return data.data;
  },

  async getRecentAlerts(params = {}) {
    const { data } = await apiClient.get('/dashboard/recent-alerts', { params });
    return data.data;
  },
};
