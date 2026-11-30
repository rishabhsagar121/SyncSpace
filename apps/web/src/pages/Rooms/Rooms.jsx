import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Clapperboard,
  Globe,
  Headphones,
  KeyRound,
  Lock,
  MonitorPlay,
  Plus,
  Search,
  Users,
  Youtube,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import CreateRoomModal from '@/features/rooms/components/CreateRoomModal';
import JoinRoomModal from '@/features/rooms/components/JoinRoomModal';
import { useMyRooms } from '@/features/rooms/hooks/useRooms';

const MODE_META = {
  YOUTUBE: { label: 'YouTube', icon: Youtube, group: 'movies' },
  LOCAL_VIDEO: { label: 'Local video', icon: Clapperboard, group: 'movies' },
  STREAMING_EXTENSION: { label: 'Streaming tab', icon: MonitorPlay, group: 'movies' },
  MUSIC: { label: 'Music', icon: Headphones, group: 'music' },
};

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'movies', label: 'Movie Rooms' },
  { id: 'music', label: 'Music Rooms' },
  { id: 'public', label: 'Public' },
  { id: 'private', label: 'Private' },
];

function inFilter(room, filter) {
  const group = MODE_META[room.mode]?.group;
  if (filter === 'movies') return group === 'movies';
  if (filter === 'music') return group === 'music';
  if (filter === 'public') return room.visibility === 'PUBLIC';
  if (filter === 'private') return room.visibility !== 'PUBLIC';
  return true;
}

function RoomCard({ room, onOpen }) {
  const meta = MODE_META[room.mode] || { label: 'Room', icon: Clapperboard };
  const Icon = meta.icon;
  const isPublic = room.visibility === 'PUBLIC';
  const VisIcon = isPublic ? Globe : Lock;
  const visLabel = room.visibility === 'PASSWORD_PROTECTED' ? 'Password' : isPublic ? 'Public' : 'Private';

  return (
    <article className="group overflow-hidden rounded-xl border border-border bg-stage-overlay transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong">
      <div className="relative grid aspect-video place-items-center bg-gradient-to-br from-ember/30 via-[#1a0a0b] to-stage">
        <Icon className="h-12 w-12 text-ember/70 transition-transform duration-200 group-hover:scale-110" />
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 text-[11px] font-medium text-paper">
          <VisIcon className="h-3 w-3" /> {visLabel}
        </span>
        <span className="absolute right-3 top-3 rounded-md bg-ember px-2 py-1 text-[11px] font-semibold text-white">
          {meta.label}
        </span>
      </div>
      <div className="p-4">
        <h3 className="truncate font-display text-lg font-bold text-paper">{room.name}</h3>
        <p className="mt-0.5 truncate text-sm text-paper-muted">Hosted by {room.host?.username || 'someone'}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-sm text-paper-muted">
            <Users className="h-4 w-4" /> {room._count?.members ?? 0} member{room._count?.members === 1 ? '' : 's'}
          </span>
          <Button size="sm" onClick={() => onOpen(room.id)}>
            Join Room
          </Button>
        </div>
      </div>
    </article>
  );
}

export default function Rooms() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const { data: rooms, isLoading } = useMyRooms();

  const [filter, setFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);

  const all = rooms || [];
  const needle = query.trim().toLowerCase();
  const visible = all.filter(
    (r) =>
      inFilter(r, filter) &&
      (!needle || r.name?.toLowerCase().includes(needle) || r.host?.username?.toLowerCase().includes(needle))
  );

  const onSearch = (value) => setParams(value ? { q: value } : {}, { replace: true });

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1400px] space-y-6 p-4 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-paper">Rooms</h1>
            <p className="text-sm text-paper-muted">Your watch and listen rooms. Jump back in or start a new one.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setJoinOpen(true)}>
              <KeyRound className="h-4 w-4" /> Join with code
            </Button>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> Create Room
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper-muted" />
            <input
              value={query}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search rooms or hosts…"
              className="h-10 w-full rounded-lg border border-border bg-stage-raised pl-10 pr-3 text-sm text-paper outline-none placeholder:text-paper-muted focus:border-ember"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const count = all.filter((r) => inFilter(r, f.id)).length;
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? 'border-ember bg-ember text-white'
                      : 'border-border bg-stage-raised text-paper hover:border-border-strong'
                  }`}
                >
                  {f.label} <span className={active ? 'text-white/80' : 'text-paper-muted'}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="h-60 animate-pulse rounded-xl bg-stage-overlay" />
            ))}
          </div>
        )}

        {!isLoading && visible.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border px-6 py-16 text-center">
            <p className="font-display text-lg font-bold text-paper">
              {all.length === 0 ? 'No rooms yet' : 'No rooms match your search'}
            </p>
            <p className="mt-1 text-sm text-paper-muted">
              {all.length === 0
                ? 'Create a room, or join one with a code from a friend.'
                : 'Try a different search or filter.'}
            </p>
            {all.length === 0 && (
              <Button className="mt-5" onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" /> Create Room
              </Button>
            )}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {visible.map((room) => (
            <RoomCard key={room.id} room={room} onOpen={(id) => navigate(`/app/rooms/${id}`)} />
          ))}
        </div>
      </div>

      <CreateRoomModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <JoinRoomModal open={joinOpen} onClose={() => setJoinOpen(false)} />
    </div>
  );
}