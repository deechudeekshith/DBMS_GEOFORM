import api from './api';

export const priceService = {
  getAll: async () => {
    // TODO: Connect to real backend
    // return (await api.get('/prices')).data;
    return [];
  },
  getById: async (id) => {
    // TODO: Connect to real backend
    // return (await api.get(`/prices/${id}`)).data;
    return null;
  },
  create: async (data) => {
    // TODO: Connect to real backend
    // return (await api.post('/prices', data)).data;
    return data;
  },
  update: async (id, data) => {
    // TODO: Connect to real backend
    // return (await api.put(`/prices/${id}`, data)).data;
    return data;
  },
  delete: async (id) => {
    // TODO: Connect to real backend
    // await api.delete(`/prices/${id}`);
    return true;
  }
};
