import API from './api';

export const getTrades = async (params = {}) => {
  const response = await API.get('/trades', { params });
  return response.data;
};

export const getTradeById = async (id) => {
  const response = await API.get(`/trades/${id}`);
  return response.data;
};

export const createTrade = async (tradeData) => {
  const response = await API.post('/trades', tradeData);
  return response.data;
};

export const updateTrade = async (id, tradeData) => {
  const response = await API.put(`/trades/${id}`, tradeData);
  return response.data;
};

export const deleteTrade = async (id) => {
  const response = await API.delete(`/trades/${id}`);
  return response.data;
};
