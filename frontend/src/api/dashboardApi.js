import axiosClient from './axiosClient';

export const dashboardApi = {
  getAdminDashboard: () => axiosClient.get('/dashboard/admin'),
  getCaretakerDashboard: () => axiosClient.get('/dashboard/caretaker'),
};