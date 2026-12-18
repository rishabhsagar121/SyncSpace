// apps/web/src/features/catalog/api/catalogApi.js
import api from '@/lib/axios';

export const catalogApi = {
  home: async () => {
    const { data } = await api.get('/catalog/home');
    return data.data;
  },

  browse: async (params) => {
    const { data } = await api.get('/catalog/browse', { params });
    return data.data;
  },

  search: async (params) => {
    const { data } = await api.get('/catalog/search', { params });
    return data.data;
  },

  suggest: async (q) => {
    const { data } = await api.get('/catalog/suggest', { params: { q } });
    return data.data.suggestions;
  },

  genres: async () => {
    const { data } = await api.get('/catalog/genres');
    return data.data.genres;
  },

  details: async (type, id) => {
    const { data } = await api.get(`/catalog/details/${type}/${id}`);
    return data.data;
  },

  season: async (id, seasonNumber) => {
    const { data } = await api.get(`/catalog/tv/${id}/season/${seasonNumber}`);
    return data.data;
  },
};