import api from './api';

export const getAIAdvice = async (prompt) => {
  const response = await api.post('/ai/chat', { prompt });
  return response.data.data;
};

export const generateInsights = async () => {
  const response = await api.post('/ai/generate-insights');
  return response.data.data;
};

export const getLatestInsight = async () => {
  const response = await api.get('/ai/latest-insight');
  return response.data.data;
};
