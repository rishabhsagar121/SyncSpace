import { tmdbGet, imageUrl, TTL } from './tmdb.client.js';
import { AppError } from '../../utils/AppError.js';

const CATEGORIES = {
  movies: { kind: 'movie', languages: [] },
  tv: { kind: 'tv', languages: [] },
  bollywood: { kind: 'movie', languages: ['hi'] },
  hollywood: { kind: 'movie', languages: ['en'] },
  south: { kind: 'movie', languages: ['te', 'ta', 'ml', 'kn'] },
};

const SORTS = new Set(['popular', 'top', 'latest']);

const round1 = (n) => (typeof n === 'number' ? Math.round(n * 10) / 10 : 0);
const yearOf = (date) => (date ? String(date).slice(0, 4) : null);

function shape(raw, kind) {
  const isMovie = kind === 'movie';
  const date = (isMovie ? raw.release_date : raw.first_air_date) || '';
  return {
    id: raw.id,
    mediaType: kind,
    title: isMovie ? raw.title : raw.name,
    overview: raw.overview || '',
    posterUrl: imageUrl(raw.poster_path, 'w342'),
    backdropUrl: imageUrl(raw.backdrop_path, 'w1280'),
    rating: round1(raw.vote_average),
    year: yearOf(date),
    releaseDate: date,
    popularity: raw.popularity || 0,
    genreIds: raw.genre_ids || [],
    language: raw.original_language || null,
  };
}

const comparators = {
  popular: (a, b) => b.popularity - a.popularity,
  top: (a, b) => b.rating - a.rating,
  latest: (a, b) => b.releaseDate.localeCompare(a.releaseDate),
};

export async function browseCatalog({ category, sort, page, genre }) {
  const config = CATEGORIES[category];
  if (!config) throw AppError.badRequest('Unknown category');

  const sortKey = SORTS.has(sort) ? sort : 'popular';
  const pageNumber = Math.min(500, Math.max(1, parseInt(page, 10) || 1));
  const genreId = /^\d+$/.test(String(genre || '')) ? String(genre) : undefined;
  const kind = config.kind;

  const today = new Date().toISOString().slice(0, 10);
  const dateField = kind === 'tv' ? 'first_air_date' : 'primary_release_date';
  const sortBy =
    sortKey === 'top' ? 'vote_average.desc' : sortKey === 'latest' ? `${dateField}.desc` : 'popularity.desc';

  const base = {
    page: pageNumber,
    include_adult: false,
    sort_by: sortBy,
    with_genres: genreId,
    ...(sortKey === 'top' ? { 'vote_count.gte': kind === 'tv' ? 200 : 300 } : {}),
    ...(sortKey === 'latest' ? { [`${dateField}.lte`]: today, 'vote_count.gte': 10 } : {}),
  };

  const languages = config.languages.length ? config.languages : [undefined];
  const pages = await Promise.all(
    languages.map((language) =>
      tmdbGet(`/discover/${kind}`, { ...base, with_original_language: language }, TTL.medium)
    )
  );

  const seen = new Set();
  const results = pages
    .flatMap((data) => (data.results || []).map((raw) => shape(raw, kind)))
    .filter((item) => {
      if (!item.posterUrl || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });

  if (languages.length > 1) results.sort(comparators[sortKey]);

  const totalPages = Math.min(500, Math.max(1, ...pages.map((d) => d.total_pages || 1)));
  return { page: pageNumber, totalPages, results };
}