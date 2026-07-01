import api from './api';

export const getBudgets = async (params) => {
  const response = await api.get('/budgets', { params });
  return response.data.data;
};

export const getBudgetUtilization = async (month, year) => {
  const response = await api.get('/budgets/utilization', { params: { month, year } });
  return response.data.data;
};

export const createBudget = async (data) => {
  const response = await api.post('/budgets', data);
  return response.data.data;
};

export const updateBudget = async (id, data) => {
  const response = await api.put(`/budgets/${id}`, data);
  return response.data.data;
};

export const deleteBudget = async (id) => {
  const response = await api.delete(`/budgets/${id}`);
  return response.data.data;
};
