import axiosClient from './axiosClient';

export const growthApi = {
  addMonitoringRecord: (treeId, formData) => {
    return axiosClient.post(`/monitoring/${treeId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getTreeMonitoringHistory: (treeId) => axiosClient.get(`/monitoring/tree/${treeId}`),
  getMonitoringComparison: (treeId) => axiosClient.get(`/monitoring/compare/${treeId}`),
};