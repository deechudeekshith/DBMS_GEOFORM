import api from './api';

export const inputService = {
  getAll: async () => {
    // TODO: Connect to real backend
    // return (await api.get('/inputs')).data;
    return [];
  },
  getById: async (id) => {
    // TODO: Connect to real backend
    // return (await api.get(`/inputs/${id}`)).data;
    return null;
  },
  create: async (data) => {
    // TODO: Connect to real backend
    // return (await api.post('/inputs', data)).data;
    return data;
  },
  update: async (id, data) => {
    // TODO: Connect to real backend
    // return (await api.put(`/inputs/${id}`, data)).data;
    return data;
  },
  delete: async (id) => {
    // TODO: Connect to real backend
    // await api.delete(`/inputs/${id}`);
    return true;
  }
};
