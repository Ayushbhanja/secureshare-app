import apiClient from './apiClient';

export const shareService = {
  async createShare({ scanId, label, expiresInHours = 24, maxViews = null, allowDownload = true }) {
    const { data } = await apiClient.post('/shares', {
      scanId,
      label,
      expiresInHours,
      maxViews,
      allowDownload,
    });
    return data.data;
  },

  async listShares(params = {}) {
    const { data } = await apiClient.get('/shares', { params });
    return {
      items: data.data,
      meta: data.meta,
    };
  },

  async revokeShare(shareId) {
    const { data } = await apiClient.patch(`/shares/${shareId}/revoke`);
    return data.data;
  },

  async deleteShare(shareId) {
    const { data } = await apiClient.delete(`/shares/${shareId}`);
    return data;
  },

  async getPublicShare(token) {
    const { data } = await apiClient.get(`/shares/public/${token}`);
    return data.data;
  },
};
