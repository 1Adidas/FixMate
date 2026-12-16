import api from './client';

export const chatbotApi = {
  // Test chat trực tiếp với Bot
  sendMessage: (message, sessionId) =>
    api.post('/chatbot', { message, session_id: sessionId }),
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
