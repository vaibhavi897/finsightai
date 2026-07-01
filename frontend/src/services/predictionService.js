import api from './api';

export const getPrediction = async () => {
  const response = await api.get('/predictions');
  return response.data.data;
};
