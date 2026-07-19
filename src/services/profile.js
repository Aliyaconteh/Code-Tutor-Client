import { api } from './api';

export const profileService = {
  async getDashboard() {
    const response = await api.get('/profile/dashboard');
    return response.data.data;
  },

  async getProfile() {
    const response = await api.get('/profile');
    return response.data.data;
  },

  async updateProfile(data) {
    const response = await api.put('/profile', data);
    return response.data.data;
  },

  async changePassword(currentPassword, newPassword) {
    const response = await api.put('/auth/change-password', { currentPassword, newPassword });
    return response.data;
  },

  async deleteAccount(password) {
    const response = await api.delete('/profile', { data: { password } });
    return response.data;
  },
};

export default profileService;