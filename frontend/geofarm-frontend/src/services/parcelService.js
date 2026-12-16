import api from './api';

export const getParcelDetails = async (parcelId) => {
  try {
    const response = await api.get(`/parcels/${parcelId}`);
    return response.data;
  } catch (error) {
    if (error.response && error.response.data) {
      throw new Error(error.response.data.detail || 'Failed to fetch parcel details');
    }
    throw error;
  }
};

export const getFarmerParcels = async (farmerId) => {
  try {
    const response = await api.get(`/farmers/${farmerId}/parcels`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
