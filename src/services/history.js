import { api } from './api';

export const historyService = {
  async getHistory(params = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });
    
    const response = await api.get(`/history?${searchParams.toString()}`);
    return response.data.data;
  },

  async searchHistory(query, params = {}) {
    const searchParams = new URLSearchParams({ q: query, ...params });
    const response = await api.get(`/history/search?${searchParams.toString()}`);
    return response.data.data;
  },

  async filterHistory(params = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });
    
    const response = await api.get(`/history/filter?${searchParams.toString()}`);
    return response.data.data;
  },

  async getLanguages() {
    const response = await api.get('/history/languages');
    return response.data.data;
  },
};

export default historyService;