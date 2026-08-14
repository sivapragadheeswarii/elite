import API from './api';

export const getProfile = async () => {
  const response = await API.get('/profile');
  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await API.put('/profile', profileData);
  return response.data;
};

export const changePassword = async (passwordData) => {
  const response = await API.put('/profile/change-password', passwordData);
  return response.data;
};

export const updateSettings = async (settingsData) => {
  const response = await API.put('/settings', settingsData);
  return response.data;
};

export const deleteAccount = async () => {
  const response = await API.delete('/account');
  localStorage.removeItem('token');
  return response.data;
};
