import api from './api';

export const getMonthlyReport = async (params) => {
  const response = await api.get('/reports/monthly', { params });
  return response.data.data;
};

export const exportCsv = async (params) => {
  const response = await api.get('/reports/export/csv', { params, responseType: 'blob' });
  return response.data; // Blob data for download, typically no nested .data depending on backend
};

export const exportPdf = async (params) => {
  const response = await api.get('/reports/export/pdf', { params });
  return response.data.data; // It returns { pdfData } in successResponse
};
