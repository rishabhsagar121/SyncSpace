// apps/web/src/features/calendar/api/calendarApi.js
import api from '@/lib/axios';

export const calendarApi = {
  list: async () => {
    const { data } = await api.get('/calendar/events');
    return data.data.events;
  },

  invites: async () => {
    const { data } = await api.get('/calendar/invites');
    return data.data.events;
  },

  create: async (body) => {
    const { data } = await api.post('/calendar/events', body);
    return data.data.event;
  },

  respond: async (eventId, accept) => {
    const { data } = await api.patch(`/calendar/events/${eventId}/respond`, { accept });
    return data.data;
  },

  remove: async (eventId) => {
    const { data } = await api.delete(`/calendar/events/${eventId}`);
    return data.data;
  },
};