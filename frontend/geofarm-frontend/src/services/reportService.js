import api from './api';

export const getReport = async (reportId) => {
  try {
    const response = await api.get(`/reports/${reportId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getReportExportUrl = (reportId) => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
  return `${baseUrl}/reports/${reportId}/export`;
};
