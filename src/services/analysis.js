import { api } from './api';

export const analysisService = {
  async analyzeCode(code, language, provider) {
    const response = await api.post('/analyze', { code, language, provider });
    return response.data.data;
  },

  async uploadFile(file, provider) {
    const formData = new FormData();
    formData.append('file', file);
    if (provider) formData.append('provider', provider);
    
    const response = await api.post('/analyze/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  async getAnalysis(id) {
    const response = await api.get(`/analyze/${id}`);
    return response.data.data;
  },

  async deleteAnalysis(id) {
    const response = await api.delete(`/analyze/${id}`);
    return response.data;
  },
};

export default analysisService;