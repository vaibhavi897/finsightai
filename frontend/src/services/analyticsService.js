import api from './api';

export const getSummary = async () => {
  const response = await api.get('/analytics/dashboard');
  return response.data.data;
};

export const getMonthlyTrends = async (year) => {
  const response = await api.get('/analytics/income-vs-expense', { params: { year } });
  return response.data.data;
};

export const getHealthScore = async () => {
  const response = await api.get('/health/score');
  return response.data.data;
};
