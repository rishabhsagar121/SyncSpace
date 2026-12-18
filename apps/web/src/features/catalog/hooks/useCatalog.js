// apps/web/src/features/catalog/hooks/useCatalog.js
import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '../api/catalogApi';

// The old Home page code reads "type"; the catalog server sends "mediaType". Both are kept.
const withType = (item) => (item ? { ...item, type: item.mediaType } : item);

export function useCatalogHome() {
  return useQuery({
    queryKey: ['catalog', 'home'],
    queryFn: catalogApi.home,
    staleTime: 30 * 60 * 1000,
    retry: false,
    select: (data) => ({
      featured: withType(data.featured),
      trendingMovies: (data.trendingMovies || []).map(withType),
      trendingTv: (data.trendingTv || []).map(withType),
    }),
  });
}

export function useBrowse(params, enabled = true) {
  return useQuery({
    queryKey: ['catalog', 'browse', params],
    queryFn: () => catalogApi.browse(params),
    enabled,
    staleTime: 10 * 60 * 1000,
    retry: false,
  });
}

export function useSearchCatalog(params, enabled = true) {
  return useQuery({
    queryKey: ['catalog', 'search', params],
    queryFn: () => catalogApi.search(params),
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useSuggestions(q) {
  const text = (q || '').trim();
  return useQuery({
    queryKey: ['catalog', 'suggest', text],
    queryFn: () => catalogApi.suggest(text),
    enabled: text.length >= 2,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useGenres() {
  return useQuery({
    queryKey: ['catalog', 'genres'],
    queryFn: catalogApi.genres,
    staleTime: 24 * 60 * 60 * 1000,
    retry: false,
  });
}

export function useDetails(type, id) {
  return useQuery({
    queryKey: ['catalog', 'details', type, id],
    queryFn: () => catalogApi.details(type, id),
    enabled: Boolean(type && id),
    staleTime: 30 * 60 * 1000,
    retry: false,
  });
}

export function useSeason(id, seasonNumber, enabled = true) {
  return useQuery({
    queryKey: ['catalog', 'season', id, seasonNumber],
    queryFn: () => catalogApi.season(id, seasonNumber),
    enabled,
    staleTime: 30 * 60 * 1000,
    retry: false,
  });
}