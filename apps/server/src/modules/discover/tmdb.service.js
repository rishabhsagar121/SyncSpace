import { env } from '../../config/env.js';
import { MusicApiError } from '../music/youtube.service.js';

const API = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p';
const CACHE_MS = 60 * 60 * 1000;
let cache = null;

// Trending movies and shows of the week. Works with either kind of TMDB key (the short API key or the long read token).
export async function trendingMovies() {
  if (!env.TMDB_API_KEY) {
    throw new MusicApiError('Movie suggestions are not set up on the server yet (TMDB_API_KEY is missing).', 503);
  }
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;

  const key = env.TMDB_API_KEY;
  const isToken = key.startsWith('eyJ');
  const url = new URL(`${API}/trending/all/week`);
  url.searchParams.set('language', 'en-US');
  if (!isToken) url.searchParams.set('api_key', key);

  let res;
  try {
    res = await fetch(url, {
      headers: isToken ? { Authorization: `Bearer ${key}`, accept: 'application/json' } : { accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new MusicApiError('Could not reach TMDB. Please try again later.', 502);
  }
  if (res.status === 401) throw new MusicApiError('The server TMDB key is not valid.', 503);
  if (!res.ok) throw new MusicApiError('TMDB returned an error. Please try again later.', 502);

  const body = await res.json();
  const items = (body.results || [])
    .filter((r) => (r.media_type === 'movie' || r.media_type === 'tv') && r.poster_path)
    .map((r) => ({
      id: r.id,
      type: r.media_type,
      title: r.title || r.name || 'Untitled',
      overview: r.overview || '',
      rating: Number(r.vote_average) ? Math.round(r.vote_average * 10) / 10 : null,
      year: String(r.release_date || r.first_air_date || '').slice(0, 4) || null,
      posterUrl: `${IMG}/w342${r.poster_path}`,
      backdropUrl: r.backdrop_path ? `${IMG}/w1280${r.backdrop_path}` : null,
    }))
    .slice(0, 18);

  const data = { items };
  cache = { at: Date.now(), data };
  return data;
}