import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import PosterCard from '@/features/catalog/components/PosterCard';
import {
  useBrowse,
  useGenres,
  useSearchCatalog,
  useSuggestions,
} from '@/features/catalog/hooks/useCatalog';

const TABS = [
  { id: 'movies', label: 'Movies' },
  { id: 'tv', label: 'TV Shows' },
  { id: 'bollywood', label: 'Bollywood' },
  { id: 'hollywood', label: 'Hollywood' },
  { id: 'south', label: 'South Indian' },
];

const SORTS = [
  { id: 'popular', label: 'Popular' },
  { id: 'top', label: 'Top rated' },
  { id: 'latest', label: 'Latest' },
];

const TYPES = [
  { id: 'multi', label: 'All' },
  { id: 'movie', label: 'Movies' },
  { id: 'tv', label: 'TV shows' },
  { id: 'person', label: 'Actors' },
  { id: 'keyword', label: 'Keyword' },
];

const LANGUAGES = [
  ['', 'Any language'],
  ['en', 'English'],
  ['hi', 'Hindi'],
  ['te', 'Telugu'],
  ['ta', 'Tamil'],
  ['ml', 'Malayalam'],
  ['kn', 'Kannada'],
  ['ko', 'Korean'],
  ['ja', 'Japanese'],
  ['es', 'Spanish'],
  ['fr', 'French'],
];

const RATINGS = [
  ['', 'Any rating'],
  ['5', '5+'],
  ['6', '6+'],
  ['7', '7+'],
  ['8', '8+'],
];

const selectClass =
  'h-10 rounded-lg border border-border bg-stage-raised px-3 text-sm text-paper outline-none focus:border-ember';

export default function Movies() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const scrollRef = useRef(null);

  const get = (key, fallback = '') => params.get(key) || fallback;
  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) next.delete(key);
      else next.set(key, String(value));
    });
    setParams(next, { replace: true });
  };

  const tab = get('tab', 'movies');
  const sort = get('sort', 'popular');
  const genre = get('genre');
  const q = get('q');
  const type = get('type', 'multi');
  const year = get('year');
  const lang = get('lang');
  const rating = get('rating');
  const page = Math.max(1, parseInt(get('page', '1'), 10) || 1);
  const searching = q.length > 0;

  const [text, setText] = useState(q);
  const [debounced, setDebounced] = useState(q);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(text.trim()), 400);
    return () => clearTimeout(id);
  }, [text]);

  useEffect(() => {
    if (debounced !== q) update({ q: debounced, page: '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [page, tab, q]);

  const genresQ = useGenres();
  const suggestionsQ = useSuggestions(text);
  const browseQ = useBrowse({ category: tab, sort, page, genre }, !searching);
  const searchQ = useSearchCatalog(
    { q, type, page, year, language: lang, minRating: rating, genre },
    searching
  );

  const active = searching ? searchQ : browseQ;
  const data = active.data;
  const results = data?.results || [];
  const errorMessage = active.isError
    ? active.error?.response?.data?.message || 'Could not load titles. The server may be waking up, try again.'
    : '';

  const genres = genresQ.data || [];
  const suggestions = suggestionsQ.data || [];
  const showSuggestions = focused && text.trim().length >= 2 && suggestions.length > 0;

  const clearSearch = () => {
    setText('');
    setDebounced('');
    update({ q: '', type: '', year: '', lang: '', rating: '', page: '' });
  };

  const pickSuggestion = (item) => {
    setFocused(false);
    if (item.mediaType === 'person') {
      setText(item.name);
      setDebounced(item.name);
      update({ q: item.name, type: 'person', page: '' });
      return;
    }
    navigate(`/app/movies/${item.mediaType}/${item.id}`);
  };

  const genreSelect = (
    <select
      value={genre}
      onChange={(e) => update({ genre: e.target.value, page: '' })}
      className={selectClass}
      aria-label="Genre"
    >
      <option value="">All genres</option>
      {genres.map((g) => (
        <option key={g.id} value={g.id}>
          {g.name}
        </option>
      ))}
    </select>
  );

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1500px] space-y-5 p-4 pb-20 sm:p-6 md:pb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-paper">Movies &amp; TV</h1>
          <p className="text-sm text-paper-muted">Find something to watch together.</p>
        </div>

        <div className="relative max-w-2xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-paper-muted" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            placeholder="Search movies, shows, actors or keywords"
            className="h-12 w-full rounded-full border border-border bg-stage-raised pl-11 pr-11 text-sm text-paper outline-none placeholder:text-paper-muted/60 focus:border-ember"
          />
          {text && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-paper-muted hover:text-paper"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {showSuggestions && (
            <div className="surface absolute left-0 right-0 top-14 z-30 overflow-hidden rounded-xl2 p-1 shadow-card">
              {suggestions.map((item) => (
                <button
                  key={`${item.mediaType}-${item.id}`}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pickSuggestion(item)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-white/5"
                >
                  {item.posterUrl || item.profileUrl ? (
                    <img
                      src={item.posterUrl || item.profileUrl}
                      alt=""
                      className="h-12 w-8 shrink-0 rounded object-cover"
                    />
                  ) : (
                    <div className="h-12 w-8 shrink-0 rounded bg-stage-overlay" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-paper">{item.title || item.name}</p>
                    <p className="text-xs text-paper-muted">
                      {item.mediaType === 'person'
                        ? 'Actor'
                        : `${item.mediaType === 'tv' ? 'Show' : 'Movie'}${item.year ? ` · ${item.year}` : ''}`}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {searching ? (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={type}
              onChange={(e) => update({ type: e.target.value, page: '' })}
              className={selectClass}
              aria-label="Search in"
            >
              {TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
            <input
              value={year}
              inputMode="numeric"
              maxLength={4}
              placeholder="Year"
              onChange={(e) => update({ year: e.target.value.replace(/\D/g, '').slice(0, 4), page: '' })}
              className={`${selectClass} w-24`}
              aria-label="Release year"
            />
            <select
              value={lang}
              onChange={(e) => update({ lang: e.target.value, page: '' })}
              className={selectClass}
              aria-label="Language"
            >
              {LANGUAGES.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              value={rating}
              onChange={(e) => update({ rating: e.target.value, page: '' })}
              className={selectClass}
              aria-label="Minimum rating"
            >
              {RATINGS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {genreSelect}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-2">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => update({ tab: t.id, page: '', genre: '' })}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    tab === t.id ? 'bg-ember text-white' : 'bg-stage-raised text-paper-muted hover:text-paper'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="ml-auto flex flex-wrap gap-2">
              <select
                value={sort}
                onChange={(e) => update({ sort: e.target.value, page: '' })}
                className={selectClass}
                aria-label="Sort by"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              {genreSelect}
            </div>
          </div>
        )}

        {searching && !active.isLoading && !errorMessage && (
          <p className="text-sm text-paper-muted">
            {data?.totalResults ?? results.length} result{(data?.totalResults ?? results.length) === 1 ? '' : 's'} for
            &ldquo;{q}&rdquo;
          </p>
        )}

        {errorMessage && <p className="text-sm text-ember-hot">{errorMessage}</p>}

        {active.isLoading && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {Array.from({ length: 18 }, (_, i) => (
              <div key={i} className="aspect-[2/3] animate-pulse rounded-lg bg-stage-overlay" />
            ))}
          </div>
        )}

        {!active.isLoading && !errorMessage && results.length === 0 && (
          <div className="py-16 text-center">
            <h3 className="font-display text-lg font-bold text-paper">Nothing found</h3>
            <p className="mt-1 text-sm text-paper-muted">
              {searching ? 'Try different words or loosen the filters.' : 'Nothing to show here right now.'}
            </p>
          </div>
        )}

        {results.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {results.map((item) => (
              <PosterCard key={`${item.mediaType}-${item.id}`} item={item} />
            ))}
          </div>
        )}

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => update({ page: page - 1 })}
              className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-paper hover:bg-stage-overlay disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <span className="text-sm text-paper-muted">
              Page {page} of {data.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= data.totalPages}
              onClick={() => update({ page: page + 1 })}
              className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-paper hover:bg-stage-overlay disabled:opacity-40"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <p className="text-[11px] text-paper-muted">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
      </div>
    </div>
  );
}