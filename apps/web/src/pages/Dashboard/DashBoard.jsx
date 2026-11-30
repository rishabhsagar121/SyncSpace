// apps/web/src/pages/Dashboard/DashBoard.jsx
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronRight,
  Clapperboard,
  Headphones,
  KeyRound,
  MonitorPlay,
  Play,
  Plus,
  Star,
  Users,
  Youtube,
} from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import CreateRoomModal from '@/features/rooms/components/CreateRoomModal';
import JoinRoomModal from '@/features/rooms/components/JoinRoomModal';
import { useMyRooms } from '@/features/rooms/hooks/useRooms';
import { useFriendsList } from '@/features/friends/hooks/useFriends';
import { useProfileCard } from '@/features/profile/ProfileCardProvider';
import { selectCurrentUser } from '@/features/auth/authSlice';
import { discoverApi } from '@/features/discover/api/discoverApi';

const MODE_META = {
  YOUTUBE: { label: 'YouTube', icon: Youtube },
  LOCAL_VIDEO: { label: 'Local video', icon: Clapperboard },
  STREAMING_EXTENSION: { label: 'Streaming tab', icon: MonitorPlay },
  MUSIC: { label: 'Music', icon: Headphones },
};

function SectionHeader({ title, to, label = 'View All' }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="font-display text-xl font-bold text-paper">{title}</h2>
      {to && (
        <Link to={to} className="flex items-center gap-0.5 text-sm font-medium text-ember hover:underline">
          {label} <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function Hero({ items, onCreate, onJoin }) {
  const featured = items.filter((i) => i.backdropUrl).slice(0, 5);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (featured.length < 2) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % featured.length), 8000);
    return () => clearInterval(id);
  }, [featured.length]);

  const item = featured[index] || null;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-stage-overlay">
      {item && (
        <div
          key={item.id}
          className="absolute inset-0 animate-rise-in bg-cover bg-center"
          style={{ backgroundImage: `url(${item.backdropUrl})` }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-stage via-stage/85 to-stage/20" />

      <div className="relative flex min-h-[260px] flex-col justify-center gap-3 p-6 sm:min-h-[320px] sm:p-10">
        {item ? (
          <>
            <span className="text-xs font-bold uppercase tracking-widest text-ember">Featured</span>
            <h1 className="max-w-xl font-display text-3xl font-extrabold leading-tight text-paper sm:text-5xl">
              {item.title}
            </h1>
            <div className="flex items-center gap-3 text-sm text-paper-muted">
              {item.rating && (
                <span className="flex items-center gap-1 text-paper">
                  <Star className="h-4 w-4 fill-ember text-ember" /> {item.rating}
                </span>
              )}
              {item.year && <span>{item.year}</span>}
              <span className="rounded border border-border px-1.5 py-0.5 text-xs uppercase">
                {item.type === 'tv' ? 'Show' : 'Movie'}
              </span>
            </div>
            <p className="line-clamp-3 max-w-xl text-sm text-paper-muted sm:text-base">{item.overview}</p>
          </>
        ) : (
          <>
            <h1 className="max-w-xl font-display text-4xl font-extrabold leading-tight text-paper sm:text-5xl">
              Watch, Listen,
              <br />
              Chat <span className="text-ember">Together.</span>
            </h1>
            <p className="max-w-lg text-paper-muted">
              Create rooms, watch movies, listen to music, chat and hang out with your friends in real time.
            </p>
          </>
        )}

        <div className="mt-2 flex flex-wrap gap-3">
          <Button onClick={() => onCreate('LOCAL_VIDEO')}>
            <Play className="h-4 w-4 fill-current" /> Create Watch Room
          </Button>
          <Button variant="secondary" onClick={onJoin}>
            <KeyRound className="h-4 w-4" /> Join with code
          </Button>
        </div>

        {featured.length > 1 && (
          <div className="absolute bottom-4 left-6 flex gap-1.5 sm:left-10">
            {featured.map((f, i) => (
              <button
                key={f.id}
                type="button"
                aria-label={`Show ${f.title}`}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all ${i === index ? 'w-6 bg-ember' : 'w-1.5 bg-white/40'}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const { openProfile } = useProfileCard();
  const { data: rooms, isLoading: roomsLoading } = useMyRooms();
  const { data: friends } = useFriendsList();

  const moviesQ = useQuery({
    queryKey: ['discover', 'movies'],
    queryFn: discoverApi.movies,
    staleTime: 30 * 60 * 1000,
    retry: false,
  });
  const songsQ = useQuery({
    queryKey: ['discover', 'songs'],
    queryFn: discoverApi.songs,
    staleTime: 30 * 60 * 1000,
    retry: false,
  });

  const [createMode, setCreateMode] = useState(null); // null = closed, otherwise the preselected mode
  const [joinOpen, setJoinOpen] = useState(false);

  const movies = moviesQ.data || [];
  const songs = songsQ.data || [];
  const myRooms = rooms || [];
  const onlineFriends = (friends || []).filter((f) => f.user?.presenceStatus === 'ONLINE');
  const name = user?.profile?.displayName || user?.username;

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto grid max-w-[1500px] gap-6 p-4 sm:p-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-paper">Welcome back, {name}</h2>
            <p className="text-sm text-paper-muted">Ready to sync with your friends?</p>
          </div>

          <Hero items={movies} onCreate={setCreateMode} onJoin={() => setJoinOpen(true)} />

          {/* Trending movies and shows (TMDB) */}
          {(moviesQ.isLoading || movies.length > 0) && (
            <section>
              <SectionHeader title="Trending Movies & Shows" />
              <div className="flex gap-3 overflow-x-auto pb-2">
                {moviesQ.isLoading &&
                  Array.from({ length: 7 }, (_, i) => (
                    <div key={i} className="aspect-[2/3] w-[140px] shrink-0 animate-pulse rounded-lg bg-stage-overlay sm:w-[160px]" />
                  ))}
                {movies.map((m) => (
                  <div
                    key={`${m.type}-${m.id}`}
                    className="group relative aspect-[2/3] w-[140px] shrink-0 overflow-hidden rounded-lg border border-border bg-stage-overlay transition-transform duration-200 hover:scale-[1.03] sm:w-[160px]"
                    title={m.title}
                  >
                    <img src={m.posterUrl} alt={m.title} loading="lazy" className="h-full w-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2 pt-8">
                      <p className="truncate text-xs font-semibold text-white">{m.title}</p>
                      {m.rating && (
                        <p className="flex items-center gap-1 text-[11px] text-paper-muted">
                          <Star className="h-3 w-3 fill-ember text-ember" /> {m.rating}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Trending songs (YouTube) */}
          {(songsQ.isLoading || songs.length > 0) && (
            <section>
              <SectionHeader title="Trending Songs" />
              <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                {songsQ.isLoading &&
                  Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="h-[68px] animate-pulse rounded-xl bg-stage-overlay" />
                  ))}
                {songs.slice(0, 6).map((t) => (
                  <a
                    key={t.videoId}
                    href={`https://www.youtube.com/watch?v=${t.videoId}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Open on YouTube"
                    className="group flex items-center gap-3 rounded-xl border border-border bg-stage-overlay p-2.5 transition-colors hover:border-border-strong"
                  >
                    <img src={t.thumbnail} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-paper">{t.title}</p>
                      <p className="truncate text-xs text-paper-muted">{t.channel}</p>
                    </div>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ember text-white transition-colors group-hover:bg-ember-dim">
                      <Play className="h-4 w-4 fill-current" />
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Promo cards */}
          <section className="grid gap-4 md:grid-cols-2">
            <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-ember/25 to-stage-overlay p-6">
              <Clapperboard className="absolute -right-4 -top-4 h-32 w-32 text-ember/15" />
              <h3 className="font-display text-2xl font-bold text-paper">Watch Together</h3>
              <p className="mt-1 max-w-xs text-sm text-paper-muted">
                Enjoy movies and shows in sync with your friends.
              </p>
              <Button className="mt-5" onClick={() => setCreateMode('LOCAL_VIDEO')}>
                Create Watch Room <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-ember/25 to-stage-overlay p-6">
              <Headphones className="absolute -right-4 -top-4 h-32 w-32 text-ember/15" />
              <h3 className="font-display text-2xl font-bold text-paper">Listen Together</h3>
              <p className="mt-1 max-w-xs text-sm text-paper-muted">
                Stream music, share queues, and vibe together.
              </p>
              <Button className="mt-5" onClick={() => setCreateMode('MUSIC')}>
                Create Listen Room <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </section>

          {movies.length > 0 && (
            <p className="text-[11px] text-paper-muted">
              This product uses the TMDB API but is not endorsed or certified by TMDB.
            </p>
          )}
        </div>

        <aside className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-border bg-stage-raised p-4">
            <SectionHeader title={`Active Friends (${onlineFriends.length})`} to="/app/friends" />
            {onlineFriends.length === 0 ? (
              <p className="py-3 text-sm text-paper-muted">
                {(friends || []).length === 0
                  ? 'No friends yet. Add some from the Friends page.'
                  : 'No friends are online right now.'}
              </p>
            ) : (
              <div className="space-y-1">
                {onlineFriends.slice(0, 6).map(({ friendshipId, user: f }) => (
                  <button
                    key={friendshipId}
                    type="button"
                    onClick={() =>
                      openProfile(f.id, {
                        username: f.username,
                        displayName: f.profile?.displayName,
                        avatarUrl: f.profile?.avatarUrl,
                      })
                    }
                    className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-white/5"
                  >
                    <Avatar name={f.username} src={f.profile?.avatarUrl} size={40} live />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-paper">
                        {f.profile?.displayName || f.username}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-paper-muted">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> Online
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-stage-raised p-4">
            <SectionHeader title="Your Rooms" to="/app/rooms" />
            {roomsLoading && <div className="h-14 animate-pulse rounded-lg bg-stage-overlay" />}
            {!roomsLoading && myRooms.length === 0 && (
              <div className="py-2">
                <p className="text-sm text-paper-muted">You are not in any room yet.</p>
                <Button size="sm" className="mt-3" onClick={() => setCreateMode('YOUTUBE')}>
                  <Plus className="h-4 w-4" /> Create a room
                </Button>
              </div>
            )}
            <div className="space-y-1">
              {myRooms.slice(0, 5).map((room) => {
                const Icon = MODE_META[room.mode]?.icon || Clapperboard;
                return (
                  <div key={room.id} className="flex items-center gap-3 rounded-lg p-2 hover:bg-white/5">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-ember/15 text-ember">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-paper">{room.name}</p>
                      <p className="flex items-center gap-1 truncate text-xs text-paper-muted">
                        <Users className="h-3 w-3" /> {room._count?.members ?? 0} &middot;{' '}
                        {MODE_META[room.mode]?.label || 'Room'}
                      </p>
                    </div>
                    <Button size="sm" onClick={() => navigate(`/app/rooms/${room.id}`)}>
                      Join
                    </Button>
                  </div>
                );
              })}
            </div>
          </section>
        </aside>
      </div>

      <CreateRoomModal open={!!createMode} initialMode={createMode || 'YOUTUBE'} onClose={() => setCreateMode(null)} />
      <JoinRoomModal open={joinOpen} onClose={() => setJoinOpen(false)} />
    </div>
  );
}