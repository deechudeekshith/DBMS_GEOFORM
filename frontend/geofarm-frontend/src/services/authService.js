import api from './api';

export const authService = {
  getAll: async () => {
    // TODO: Connect to real backend
    // return (await api.get('/auths')).data;
    return [];
  },
  getById: async (id) => {
    // TODO: Connect to real backend
    // return (await api.get(`/auths/${id}`)).data;
    return null;
  },
  create: async (data) => {
    // TODO: Connect to real backend
    // return (await api.post('/auths', data)).data;
    return data;
  },
  update: async (id, data) => {
    // TODO: Connect to real backend
    // return (await api.put(`/auths/${id}`, data)).data;
    return data;
  },
  delete: async (id) => {
    // TODO: Connect to real backend
    // await api.delete(`/auths/${id}`);
    return true;
  }
};
