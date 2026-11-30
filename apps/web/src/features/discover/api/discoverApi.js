import api from '@/lib/axios';

export const discoverApi = {
  songs: async () => {
    const { data } = await api.get('/discover/songs');
    return data.data.tracks;
  },

  movies: async () => {
    const { data } = await api.get('/discover/movies');
    return data.data.items;
  },
};