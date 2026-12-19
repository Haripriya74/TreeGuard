import axiosClient from './axiosClient';

export const treeApi = {
  registerTree: (data) => axiosClient.post('/trees/with-photo', data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  detectSpecies: (data) => axiosClient.post('/trees/detect-species', data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  verifyPlant: (data) => axiosClient.post('/trees/detect-species', data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  getAllTrees: () => axiosClient.get('/trees'),
  getTreeById: (id) => axiosClient.get(`/trees/${id}`),
  getTreeByCode: (code) => axiosClient.get(`/trees/code/${code}`),
  getPublicTreeByCode: (code) => axiosClient.get(`/trees/public/${code}`),
  updateTree: (id, data) => axiosClient.put(`/trees/${id}`, data),
  deleteTree: (id) => axiosClient.delete(`/trees/${id}`),
};