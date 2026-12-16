import api from './api';

export const schemeService = {
  getAll: async () => {
    // TODO: Connect to real backend
    // return (await api.get('/schemes')).data;
    return [];
  },
  getById: async (id) => {
    // TODO: Connect to real backend
    // return (await api.get(`/schemes/${id}`)).data;
    return null;
  },
  create: async (data) => {
    // TODO: Connect to real backend
    // return (await api.post('/schemes', data)).data;
    return data;
  },
  update: async (id, data) => {
    // TODO: Connect to real backend
    // return (await api.put(`/schemes/${id}`, data)).data;
    return data;
  },
  delete: async (id) => {
    // TODO: Connect to real backend
    // await api.delete(`/schemes/${id}`);
    return true;
  }
};
