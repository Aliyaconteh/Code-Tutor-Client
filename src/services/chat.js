import { api } from './api';

export const chatService = {
  async sendMessage(analysisId, message, provider) {
    const response = await api.post('/chat', { analysisId, message, provider });
    return response.data.data;
  },

  async getChatHistory(analysisId) {
    const response = await api.get(`/chat/${analysisId}`);
    return response.data.data;
  },

  async deleteChatHistory(analysisId) {
    const response = await api.delete(`/chat/${analysisId}`);
    return response.data;
  },
};

export default chatService;