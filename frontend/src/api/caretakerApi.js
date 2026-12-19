import axiosClient from './axiosClient';

export const caretakerApi = {
  getAllCaretakers: () => axiosClient.get('/caretakers'),
  addCaretaker: (data) => axiosClient.post('/caretakers', data),
  updateCaretaker: (id, data) => axiosClient.put(`/caretakers/${id}`, data),
  deactivateCaretaker: (id) => axiosClient.delete(`/caretakers/${id}`),
  assignTree: (data) => axiosClient.post('/assignments', data),
  getAllAssignments: () => axiosClient.get('/assignments'),
  getAssignmentsByCaretaker: (id) => axiosClient.get(`/assignments/caretaker/${id}`),
  getMyAssignedTrees: () => axiosClient.get('/assignments/my-trees'),
  unassignTree: (id) => axiosClient.delete(`/assignments/${id}`),
};