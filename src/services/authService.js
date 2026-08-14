import API from './api';

export const register = async (userData) => {
  const response = await API.post('/auth/register', userData);
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

export const login = async (userData) => {
  const response = await API.post('/auth/login', userData);
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

export const adminLogin = async (adminData) => {
  const response = await API.post('/auth/admin-login', adminData);
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

export const logout = async () => {
  const response = await API.post('/auth/logout');
  localStorage.removeItem('token');
  return response.data;
};

export const getMe = async () => {
  const response = await API.get('/auth/me');
  return response.data;
};

export const forgotPassword = async (emailData) => {
  const response = await API.post('/auth/forgot-password', emailData);
  return response.data;
};

export const resetPassword = async (resetToken, passwordData) => {
  const response = await API.post(`/auth/reset-password/${resetToken}`, passwordData);
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};
