// apps/web/src/features/dm/api/dmApi.js
import api from '@/lib/axios';

export const dmApi = {
  conversations: async () => {
    const { data } = await api.get('/dm/conversations');
    return data.data.conversations;
  },

  start: async (userId) => {
    const { data } = await api.post('/dm/conversations', { userId });
    return data.data.conversation;
  },

  messages: async (conversationId) => {
    const { data } = await api.get(`/dm/conversations/${conversationId}/messages`);
    return data.data.messages;
  },

  send: async (conversationId, content) => {
    const { data } = await api.post(`/dm/conversations/${conversationId}/messages`, { content });
    return data.data.message;
  },

  markRead: async (conversationId) => {
    const { data } = await api.post(`/dm/conversations/${conversationId}/read`);
    return data.data;
  },
};