import { AppError } from '../../utils/AppError.js';
import { logger } from '../../config/logger.js';

const BASE = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';
const TIMEOUT_MS = 10000;
const MAX_CACHE_ENTRIES = 500;

export const TTL = {
  short: 5 * 60 * 1000,
  medium: 30 * 60 * 1000,
  long: 60 * 60 * 1000,
};

const cache = new Map();

function getCached(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (hit.expires < Date.now()) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}

function setCached(key, value, ttlMs) {
  if (cache.size >= MAX_CACHE_ENTRIES) cache.delete(cache.keys().next().value);
  cache.set(key, { value, expires: Date.now() + ttlMs });
}

export function imageUrl(path, size = 'w500') {
  return path ? `${IMAGE_BASE}/${size}${path}` : null;
}

// Works with either the short API key or the long "read access token".
export async function tmdbGet(path, params = {}, ttlMs = TTL.short) {
  const raw = (process.env.TMDB_API_KEY || '').trim();
  if (!raw) {
    throw AppError.badRequest('Movie data is not set up on the server (TMDB_API_KEY is missing)');
  }
  const isToken = raw.length > 40;

  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
  }

  const cacheKey = `${path}?${query.toString()}`;
  const hit = getCached(cacheKey);
  if (hit) return hit;

  if (!isToken) query.set('api_key', raw);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(`${BASE}${path}?${query.toString()}`, {
      signal: controller.signal,
      headers: {
        accept: 'application/json',
        ...(isToken ? { Authorization: `Bearer ${raw}` } : {}),
      },
    });
  } catch (err) {
    logger.error(`TMDB request failed: ${err.name === 'AbortError' ? 'timeout' : err.message}`);
    throw AppError.badRequest('Movie service is not reachable right now. Try again in a moment.');
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 404) throw AppError.notFound('Not found');
  if (res.status === 401) {
    logger.error('TMDB rejected the API key');
    throw AppError.badRequest('Movie service key was rejected. Check TMDB_API_KEY on the server.');
  }
  if (!res.ok) {
    logger.error(`TMDB returned ${res.status} for ${path}`);
    throw AppError.badRequest('Movie service had a problem. Try again in a moment.');
  }

  const data = await res.json();
  setCached(cacheKey, data, ttlMs);
  return data;
}