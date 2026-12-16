import api from './api';

export const submitOnboarding = async (farmer, points, optionalAnswers = {}) => {
  try {
    const response = await api.post('/onboarding', {
      farmer,
      points,
      optional_answers: optionalAnswers
    });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data) {
      throw new Error(error.response.data.detail || 'Failed to submit onboarding');
    }
    throw error;
  }
};
