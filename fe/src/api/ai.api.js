import api from './client';

const CHAT_TIMEOUT_MS = 65000;

export const aiApi = {
  sendMessage: (message, sessionId, history = [], options = {}) =>
    api.post('/ai/chat', {
      message,
      session_id: sessionId || undefined,
      history,
    }, {
      timeout: CHAT_TIMEOUT_MS,
      ...options,
    }),

  clearSession: (sessionId) =>
    api.delete(`/ai/session/${encodeURIComponent(sessionId)}`, { timeout: 5000 }),
};
