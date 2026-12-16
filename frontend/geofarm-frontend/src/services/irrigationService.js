import api from './api';

export const irrigationService = {
  getAll: async () => {
    // TODO: Connect to real backend
    // return (await api.get('/irrigations')).data;
    return [];
  },
  getById: async (id) => {
    // TODO: Connect to real backend
    // return (await api.get(`/irrigations/${id}`)).data;
    return null;
  },
  create: async (data) => {
    // TODO: Connect to real backend
    // return (await api.post('/irrigations', data)).data;
    return data;
  },
  update: async (id, data) => {
    // TODO: Connect to real backend
    // return (await api.put(`/irrigations/${id}`, data)).data;
    return data;
  },
  delete: async (id) => {
    // TODO: Connect to real backend
    // await api.delete(`/irrigations/${id}`);
    return true;
  }
};
