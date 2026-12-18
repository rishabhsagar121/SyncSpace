import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Play, Star, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import PosterCard from '@/features/catalog/components/PosterCard';
import { useDetails, useSeason } from '@/features/catalog/hooks/useCatalog';
import { useCreateRoom } from '@/features/rooms/hooks/useRooms';

function formatRuntime(minutes) {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

function Row({ title, items }) {
  const list = (items || []).filter((i) => i.posterUrl);
  if (list.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 font-display text-xl font-bold text-paper">{title}</h2>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {list.map((item) => (
          <PosterCard
            key={`${item.mediaType}-${item.id}`}
            item={item}
            className="w-[140px] shrink-0 sm:w-[160px]"
          />
        ))}
      </div>
    </section>
  );
}

function ProviderGroup({ label, list }) {
  if (!list?.length) return null;
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-paper-muted">{label}</p>
      <div className="flex flex-wrap gap-2">
        {list.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-2 rounded-lg border border-border bg-stage-overlay px-2.5 py-1.5"
          >
            {p.logoUrl && <img src={p.logoUrl} alt="" className="h-6 w-6 rounded" />}
            <span className="text-sm text-paper">{p.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DetailsView({ type, id }) {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const { data: d, isLoading, isError, error } = useDetails(type, id);
  const createRoom = useCreateRoom();

  const [trailerOpen, setTrailerOpen] = useState(false);
  const [seasonNumber, setSeasonNumber] = useState(null);

  const effectiveSeason = seasonNumber ?? d?.seasons?.[0]?.seasonNumber ?? null;
  const seasonQ = useSeason(id, effectiveSeason, type === 'tv' && effectiveSeason !== null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, []);

  const startRoom = () => {
    createRoom.mutate({ name: String(d.title).slice(0, 60), mode: 'LOCAL_VIDEO', visibility: 'PRIVATE' });
  };

  const backButton = (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className="flex items-center gap-1.5 text-sm text-paper-muted hover:text-paper"
    >
      <ArrowLeft className="h-4 w-4" /> Back
    </button>
  );

  if (isLoading) {
    return (
      <div ref={scrollRef} className="h-full overflow-y-auto">
        <div className="mx-auto max-w-[1300px] space-y-5 p-4 sm:p-6">
          {backButton}
          <div className="h-[360px] animate-pulse rounded-2xl bg-stage-overlay" />
        </div>
      </div>
    );
  }

  if (isError || !d) {
    return (
      <div ref={scrollRef} className="h-full overflow-y-auto">
        <div className="mx-auto max-w-[1300px] space-y-4 p-4 sm:p-6">
          {backButton}
          <p className="text-sm text-ember-hot">
            {error?.response?.data?.message || 'Could not load this title. Try again in a moment.'}
          </p>
        </div>
      </div>
    );
  }

  const providers = d.providers;
  const hasProviders = Boolean(
    providers && (providers.flatrate.length || providers.rent.length || providers.buy.length)
  );
  const meta = [d.year, formatRuntime(d.runtime), d.status].filter(Boolean);

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1300px] space-y-8 p-4 pb-20 sm:p-6 md:pb-6">
        {backButton}

        <section className="relative overflow-hidden rounded-2xl border border-border bg-stage-overlay">
          {d.backdropUrl && (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${d.backdropUrl})` }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-stage via-stage/90 to-stage/30" />

          <div className="relative flex flex-col gap-6 p-5 sm:flex-row sm:p-8">
            {d.posterUrl && (
              <img
                src={d.posterUrl}
                alt={d.title}
                className="hidden w-48 shrink-0 self-start rounded-xl border border-border object-cover shadow-card sm:block"
              />
            )}
            <div className="min-w-0 flex-1 space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-ember">
                {d.mediaType === 'tv' ? 'TV Show' : 'Movie'}
              </span>
              <h1 className="font-display text-3xl font-extrabold leading-tight text-paper sm:text-4xl">
                {d.title}
              </h1>
              {d.tagline && <p className="text-sm italic text-paper-muted">{d.tagline}</p>}

              <div className="flex flex-wrap items-center gap-3 text-sm text-paper-muted">
                {d.rating > 0 && (
                  <span className="flex items-center gap-1 text-paper">
                    <Star className="h-4 w-4 fill-ember text-ember" /> {d.rating}
                  </span>
                )}
                {meta.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>

              {d.genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {d.genres.map((g) => (
                    <span key={g.id} className="rounded-full border border-border px-3 py-1 text-xs text-paper">
                      {g.name}
                    </span>
                  ))}
                </div>
              )}

              <p className="max-w-2xl text-sm text-paper-muted sm:text-base">{d.overview}</p>

              {d.director?.length > 0 && (
                <p className="text-sm text-paper-muted">
                  <span className="text-paper">{d.mediaType === 'tv' ? 'Created by' : 'Director'}:</span>{' '}
                  {d.director.join(', ')}
                </p>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                <Button onClick={startRoom} isLoading={createRoom.isPending}>
                  <Play className="h-4 w-4 fill-current" /> Create Watch Room
                </Button>
                {d.trailer && (
                  <Button variant="secondary" onClick={() => setTrailerOpen(true)}>
                    <Play className="h-4 w-4" /> Watch Trailer
                  </Button>
                )}
              </div>
              {createRoom.isError && (
                <p className="text-sm text-ember-hot">
                  {createRoom.error?.response?.data?.message || 'Could not create the room. Try again.'}
                </p>
              )}
              <p className="text-xs text-paper-muted">
                This makes a private room named after this title. The host can stream a video file they own, and
                friends join with the room code.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-stage-raised p-5">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <h2 className="font-display text-xl font-bold text-paper">Where to watch</h2>
            <span className="rounded-full border border-border px-2.5 py-0.5 text-xs text-paper-muted">
              {hasProviders ? 'Available on external platforms' : 'Details only'}
            </span>
          </div>
          {hasProviders ? (
            <div className="space-y-4">
              <ProviderGroup label="Stream" list={providers.flatrate} />
              <ProviderGroup label="Rent" list={providers.rent} />
              <ProviderGroup label="Buy" list={providers.buy} />
              {providers.link && (
                <a
                  href={providers.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-ember hover:underline"
                >
                  See all options <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ) : (
            <p className="text-sm text-paper-muted">
              No streaming information was found for your region ({providers?.region || 'IN'}).
            </p>
          )}
          <p className="mt-3 text-[11px] text-paper-muted">Streaming availability data by JustWatch.</p>
        </section>

        {d.cast.length > 0 && (
          <section>
            <h2 className="mb-3 font-display text-xl font-bold text-paper">Cast</h2>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {d.cast.map((c) => (
                <div key={c.id} className="w-[100px] shrink-0 text-center">
                  {c.profileUrl ? (
                    <img
                      src={c.profileUrl}
                      alt=""
                      loading="lazy"
                      className="mx-auto h-24 w-24 rounded-full object-cover"
                    />
                  ) : (
                    <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-stage-overlay text-2xl font-bold text-paper">
                      {(c.name || '?')[0]}
                    </div>
                  )}
                  <p className="mt-2 line-clamp-2 text-xs font-semibold text-paper">{c.name}</p>
                  {c.character && <p className="line-clamp-2 text-[11px] text-paper-muted">{c.character}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {d.mediaType === 'tv' && d.seasons.length > 0 && (
          <section>
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <h2 className="font-display text-xl font-bold text-paper">Episodes</h2>
              <select
                value={effectiveSeason ?? ''}
                onChange={(e) => setSeasonNumber(Number(e.target.value))}
                className="h-10 rounded-lg border border-border bg-stage-raised px-3 text-sm text-paper outline-none focus:border-ember"
                aria-label="Season"
              >
                {d.seasons.map((s) => (
                  <option key={s.seasonNumber} value={s.seasonNumber}>
                    {s.name} ({s.episodeCount} episodes)
                  </option>
                ))}
              </select>
            </div>

            {seasonQ.isLoading && <div className="h-24 animate-pulse rounded-xl bg-stage-overlay" />}
            {seasonQ.isError && (
              <p className="text-sm text-ember-hot">Could not load the episodes. Try again in a moment.</p>
            )}
            <div className="space-y-3">
              {(seasonQ.data?.episodes || []).map((e) => (
                <div
                  key={e.episodeNumber}
                  className="flex gap-3 rounded-xl border border-border bg-stage-raised p-3"
                >
                  {e.stillUrl ? (
                    <img
                      src={e.stillUrl}
                      alt=""
                      loading="lazy"
                      className="hidden h-20 w-36 shrink-0 rounded-lg object-cover sm:block"
                    />
                  ) : (
                    <div className="hidden h-20 w-36 shrink-0 rounded-lg bg-stage-overlay sm:block" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-paper">
                      {e.episodeNumber}. {e.name}
                    </p>
                    <p className="text-xs text-paper-muted">
                      {[e.airDate, formatRuntime(e.runtime)].filter(Boolean).join(' · ')}
                    </p>
                    {e.overview && <p className="mt-1 line-clamp-2 text-sm text-paper-muted">{e.overview}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <Row title="Similar" items={d.similar} />
        <Row title="Recommended for you" items={d.recommendations} />

        <p className="text-[11px] text-paper-muted">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
      </div>

      {trailerOpen && d.trailer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-4xl">
            <div className="mb-2 flex items-center justify-between">
              <p className="truncate text-sm font-semibold text-white">{d.trailer.name}</p>
              <button
                type="button"
                onClick={() => setTrailerOpen(false)}
                className="rounded-lg p-1 text-white hover:bg-white/10"
                aria-label="Close trailer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video overflow-hidden rounded-xl bg-black">
              <iframe
                title="Trailer"
                src={`https://www.youtube-nocookie.com/embed/${d.trailer.key}?autoplay=1&rel=0`}
                allow="autoplay; encrypted-media; fullscreen"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MovieDetails() {
  const { type, id } = useParams();
  return <DetailsView key={`${type}-${id}`} type={type} id={id} />;
}