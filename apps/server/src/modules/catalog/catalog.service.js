import { tmdbGet, imageUrl, TTL } from './tmdb.client.js';
import { AppError } from '../../utils/AppError.js';

const MEDIA_TYPES = new Set(['movie', 'tv']);
const SEARCH_TYPES = new Set(['multi', 'movie', 'tv', 'person', 'keyword']);

const yearOf = (date) => (date ? String(date).slice(0, 4) : null);
const round1 = (n) => (typeof n === 'number' ? Math.round(n * 10) / 10 : 0);
const clampPage = (p) => Math.min(500, Math.max(1, parseInt(p, 10) || 1));

function shapeItem(raw, forcedType) {
  const mediaType = forcedType || raw.media_type;

  if (mediaType === 'person') {
    return {
      id: raw.id,
      mediaType: 'person',
      name: raw.name,
      profileUrl: imageUrl(raw.profile_path, 'w185'),
      knownFor: (raw.known_for || []).map((k) => k.title || k.name).filter(Boolean).slice(0, 3),
    };
  }
  if (!MEDIA_TYPES.has(mediaType)) return null;

  const isMovie = mediaType === 'movie';
  return {
    id: raw.id,
    mediaType,
    title: isMovie ? raw.title : raw.name,
    overview: raw.overview || '',
    posterUrl: imageUrl(raw.poster_path, 'w342'),
    backdropUrl: imageUrl(raw.backdrop_path, 'w1280'),
    rating: round1(raw.vote_average),
    year: yearOf(isMovie ? raw.release_date : raw.first_air_date),
    genreIds: raw.genre_ids || [],
    language: raw.original_language || null,
  };
}

const shapeList = (list = [], forcedType) =>
  list.map((r) => shapeItem(r, forcedType)).filter(Boolean);

function shapePage(data, forcedType, filterFn) {
  const results = shapeList(data.results, forcedType);
  return {
    page: data.page || 1,
    totalPages: Math.min(data.total_pages || 1, 500),
    totalResults: data.total_results || 0,
    results: filterFn ? results.filter(filterFn) : results,
  };
}

function pickTrailer(videos = []) {
  const yt = videos.filter((v) => v.site === 'YouTube');
  const best =
    yt.find((v) => v.type === 'Trailer' && v.official) ||
    yt.find((v) => v.type === 'Trailer') ||
    yt.find((v) => v.type === 'Teaser');
  return best ? { key: best.key, name: best.name } : null;
}

function shapeProviders(block, region) {
  const entry = block?.results?.[region];
  const map = (arr = []) =>
    arr.map((p) => ({ id: p.provider_id, name: p.provider_name, logoUrl: imageUrl(p.logo_path, 'w92') }));
  return {
    region,
    link: entry?.link || null,
    flatrate: map(entry?.flatrate),
    rent: map(entry?.rent),
    buy: map(entry?.buy),
    attribution: 'JustWatch',
  };
}

function assertType(type) {
  if (!MEDIA_TYPES.has(type)) throw AppError.badRequest('Type must be movie or tv');
}

function assertId(id) {
  if (!/^\d+$/.test(String(id))) throw AppError.badRequest('Invalid id');
}

export const catalogService = {
  async home() {
    const [movies, tv] = await Promise.all([
      tmdbGet('/trending/movie/week', {}, TTL.medium),
      tmdbGet('/trending/tv/week', {}, TTL.medium),
    ]);
    const trendingMovies = shapeList(movies.results, 'movie');
    const trendingTv = shapeList(tv.results, 'tv');

    // The featured title changes once a day, picked from this week's trending list.
    const candidates = [...trendingMovies.slice(0, 8), ...trendingTv.slice(0, 4)].filter(
      (item) => item.backdropUrl && item.overview
    );
    const dayNumber = Math.floor(Date.now() / 86400000);
    const featured = candidates.length ? candidates[dayNumber % candidates.length] : null;

    return { featured, trendingMovies, trendingTv };
  },

  async trending({ type = 'all', page }) {
    const kind = ['movie', 'tv', 'all'].includes(type) ? type : 'all';
    const data = await tmdbGet(`/trending/${kind}/week`, { page: clampPage(page) }, TTL.medium);
    return shapePage(data, kind === 'all' ? undefined : kind);
  },

  async popular({ type = 'movie', page }) {
    const kind = type === 'tv' ? 'tv' : 'movie';
    const data = await tmdbGet(`/${kind}/popular`, { page: clampPage(page) }, TTL.medium);
    return shapePage(data, kind);
  },

  async genres() {
    const [movie, tv] = await Promise.all([
      tmdbGet('/genre/movie/list', {}, TTL.long),
      tmdbGet('/genre/tv/list', {}, TTL.long),
    ]);
    const byId = new Map();
    [...(movie.genres || []), ...(tv.genres || [])].forEach((g) => byId.set(g.id, g.name));
    return [...byId.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  },

  async suggest(q) {
    const query = String(q || '').trim().slice(0, 100);
    if (query.length < 2) return [];
    const data = await tmdbGet('/search/multi', { query, page: 1, include_adult: false }, TTL.short);
    return shapeList(data.results)
      .filter((item) => item.mediaType !== 'person' || item.name)
      .slice(0, 6);
  },

  async search({ q, type = 'multi', page, year, language, minRating, genre }) {
    const query = String(q || '').trim().slice(0, 100);
    const pageNumber = clampPage(page);
    const searchType = SEARCH_TYPES.has(type) ? type : 'multi';

    const filters = {
      year: /^\d{4}$/.test(String(year || '')) ? String(year) : null,
      language: /^[a-z]{2}$/.test(String(language || '')) ? language : null,
      minRating: Number(minRating) > 0 ? Number(minRating) : 0,
      genre: /^\d+$/.test(String(genre || '')) ? Number(genre) : null,
    };
    const hasFilters = Boolean(filters.year || filters.language || filters.minRating || filters.genre);

    // No words typed, only filters: use TMDB's discover list.
    if (!query) {
      if (!hasFilters) throw AppError.badRequest('Type something to search, or pick a filter');
      const kind = searchType === 'tv' ? 'tv' : 'movie';
      const data = await tmdbGet(
        `/discover/${kind}`,
        {
          page: pageNumber,
          sort_by: 'popularity.desc',
          include_adult: false,
          with_genres: filters.genre,
          with_original_language: filters.language,
          'vote_average.gte': filters.minRating || undefined,
          'vote_count.gte': filters.minRating ? 100 : undefined,
          [kind === 'tv' ? 'first_air_date_year' : 'primary_release_year']: filters.year,
        },
        TTL.short
      );
      return shapePage(data, kind);
    }

    // Search by keyword (topics like "space" or "heist").
    if (searchType === 'keyword') {
      const kw = await tmdbGet('/search/keyword', { query, page: 1 }, TTL.short);
      const ids = (kw.results || []).slice(0, 3).map((k) => k.id);
      if (ids.length === 0) return { page: 1, totalPages: 1, totalResults: 0, results: [] };
      const data = await tmdbGet(
        '/discover/movie',
        { with_keywords: ids.join('|'), page: pageNumber, sort_by: 'popularity.desc', include_adult: false },
        TTL.short
      );
      return shapePage(data, 'movie');
    }

    const endpoint = `/search/${searchType}`;
    const data = await tmdbGet(
      endpoint,
      {
        query,
        page: pageNumber,
        include_adult: false,
        ...(searchType === 'movie' && filters.year ? { year: filters.year } : {}),
        ...(searchType === 'tv' && filters.year ? { first_air_date_year: filters.year } : {}),
      },
      TTL.short
    );

    const passes = (item) => {
      if (item.mediaType === 'person') return !hasFilters;
      if (filters.language && item.language !== filters.language) return false;
      if (filters.minRating && item.rating < filters.minRating) return false;
      if (filters.genre && !item.genreIds.includes(filters.genre)) return false;
      if (filters.year && item.year !== filters.year) return false;
      return true;
    };

    return shapePage(data, searchType === 'multi' || searchType === 'person' ? undefined : searchType, passes);
  },

  async details(type, id, region) {
    assertType(type);
    assertId(id);
    const safeRegion = /^[A-Za-z]{2}$/.test(String(region || '')) ? region.toUpperCase() : 'IN';

    const data = await tmdbGet(
      `/${type}/${id}`,
      { append_to_response: 'credits,videos,similar,recommendations,watch/providers' },
      TTL.long
    );

    const isMovie = type === 'movie';
    const crew = data.credits?.crew || [];

    return {
      id: data.id,
      mediaType: type,
      title: isMovie ? data.title : data.name,
      tagline: data.tagline || '',
      overview: data.overview || '',
      posterUrl: imageUrl(data.poster_path, 'w500'),
      backdropUrl: imageUrl(data.backdrop_path, 'w1280'),
      rating: round1(data.vote_average),
      voteCount: data.vote_count || 0,
      year: yearOf(isMovie ? data.release_date : data.first_air_date),
      releaseDate: (isMovie ? data.release_date : data.first_air_date) || null,
      runtime: isMovie ? data.runtime || null : data.episode_run_time?.[0] || null,
      genres: (data.genres || []).map((g) => ({ id: g.id, name: g.name })),
      status: data.status || null,
      language: data.original_language || null,
      cast: (data.credits?.cast || []).slice(0, 12).map((c) => ({
        id: c.id,
        name: c.name,
        character: c.character || '',
        profileUrl: imageUrl(c.profile_path, 'w185'),
      })),
      director: isMovie
        ? crew.filter((c) => c.job === 'Director').map((c) => c.name)
        : (data.created_by || []).map((c) => c.name),
      trailer: pickTrailer(data.videos?.results),
      similar: shapeList(data.similar?.results, type).slice(0, 12),
      recommendations: shapeList(data.recommendations?.results, type).slice(0, 12),
      seasons: isMovie
        ? []
        : (data.seasons || [])
            .filter((s) => s.season_number > 0)
            .map((s) => ({
              seasonNumber: s.season_number,
              name: s.name,
              episodeCount: s.episode_count,
              airDate: s.air_date || null,
              posterUrl: imageUrl(s.poster_path, 'w342'),
            })),
      providers: shapeProviders(data['watch/providers'], safeRegion),
    };
  },

  async season(id, seasonNumber) {
    assertId(id);
    if (!/^\d+$/.test(String(seasonNumber))) throw AppError.badRequest('Invalid season');
    const data = await tmdbGet(`/tv/${id}/season/${seasonNumber}`, {}, TTL.long);
    return {
      seasonNumber: data.season_number,
      name: data.name,
      overview: data.overview || '',
      episodes: (data.episodes || []).map((e) => ({
        episodeNumber: e.episode_number,
        name: e.name,
        overview: e.overview || '',
        stillUrl: imageUrl(e.still_path, 'w300'),
        airDate: e.air_date || null,
        runtime: e.runtime || null,
        rating: round1(e.vote_average),
      })),
    };
  },
};