import axiosClient from './axiosClient';

export const healthApi = {
  analyzeHealth: (treeId, formData) => {
    return axiosClient.post(`/health/analyze/${treeId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getTreeHealthRecords: (treeId) => axiosClient.get(`/health/tree/${treeId}`),
  getLatestHealthRecord: (treeId) => axiosClient.get(`/health/latest/${treeId}`),
};