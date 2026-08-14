import API from './api';

export const getAnalyticsData = async (params = {}) => {
  const response = await API.get('/analytics', { params });
  return response.data;
};
