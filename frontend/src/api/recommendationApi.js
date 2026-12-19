import axiosClient from './axiosClient';

export const recommendationApi = {
  generateRecommendation: (treeId) => axiosClient.post(`/recommendations/generate/${treeId}`),
  getTreeRecommendations: (treeId) => axiosClient.get(`/recommendations/tree/${treeId}`),
  getLatestRecommendation: (treeId) => axiosClient.get(`/recommendations/latest/${treeId}`),
  getAllRecommendations: () => axiosClient.get('/recommendations/all'),
};