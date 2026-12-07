import apiClient from './apiClient';

export const scanService = {
  async scanText({ text, autoRedact = true }) {
    const { data } = await apiClient.post('/scans/text', { text, autoRedact });
    return data.data;
  },

  async scanFile({ file, autoRedact = true }) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('autoRedact', String(autoRedact));

    const { data } = await apiClient.post('/scans/file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data.data;
  },

  async listScans(params = {}) {
    const { data } = await apiClient.get('/scans', { params });
    return {
      items: data.data,
      meta: data.meta,
    };
  },

  async getScanById(scanId) {
    const { data } = await apiClient.get(`/scans/${scanId}`);
    return data.data;
  },

  async deleteScan(scanId) {
    const { data } = await apiClient.delete(`/scans/${scanId}`);
    return data;
  },
};
