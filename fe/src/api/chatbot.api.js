import api from './client';
import { aiApi } from './ai.api';

export const chatbotApi = {
  // All chat surfaces use the same RAG + Agent AI pipeline.
  sendMessage: (message, sessionId, history = [], options = {}) =>
    aiApi.sendMessage(message, sessionId, history, options),
  clearSession: (sessionId) => aiApi.clearSession(sessionId),
  // Quản lý tri thức FAQ cho Bot
  getKnowledge: (params) => api.get('/chatbot-knowledge', { params }),
  createKnowledge: (data) => api.post('/chatbot-knowledge', data),
  updateKnowledge: (id, data) => api.put(`/chatbot-knowledge/${id}`, data),
  deleteKnowledge: (id) => api.delete(`/chatbot-knowledge/${id}`),
  // Xem lịch sử hội thoại khách hàng với Bot
  getConversations: () => api.get('/chatbot-knowledge/conversations'),
  getConversationMessages: (sessionId) =>
    api.get(`/chatbot-knowledge/conversations/${sessionId}`),
};
