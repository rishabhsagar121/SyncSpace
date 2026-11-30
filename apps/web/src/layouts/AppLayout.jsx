// apps/web/src/layouts/AppLayout.jsx
import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Search } from 'lucide-react';
import Sidebar from '@/components/layout/Sidebar';
import SyncPulse from '@/components/brand/SyncPulse';
import Avatar from '@/components/ui/Avatar';
import NotificationBell from '@/features/notifications/components/NotificationBell';
import { MusicProvider } from '@/features/music/MusicProvider';
import MusicDock from '@/features/music/components/MusicDock';
import { ProfileCardProvider } from '@/features/profile/ProfileCardProvider';
import { selectCurrentUser } from '@/features/auth/authSlice';

export default function AppLayout() {
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const [query, setQuery] = useState('');

  // The search box opens the Rooms page with that search already applied
  const onSearch = (e) => {
    e.preventDefault();
    const text = query.trim();
    navigate(text ? `/app/rooms?q=${encodeURIComponent(text)}` : '/app/rooms');
  };

  const displayName = user?.profile?.displayName || user?.username;

  return (
    <MusicProvider>
      <ProfileCardProvider>
        <div className="flex h-[100dvh] overflow-hidden bg-stage">
          <Sidebar />
          {/* pb-14 leaves room for the bottom menu on phones */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden pb-14 md:pb-0">
            <div className="flex items-center gap-3 border-b border-border px-4 py-2.5 md:px-6">
              <Link to="/app" className="shrink-0 md:hidden" aria-label="Home">
                <SyncPulse size={26} />
              </Link>

              <form onSubmit={onSearch} className="relative min-w-0 max-w-xl flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search your rooms…"
                  aria-label="Search your rooms"
                  className="h-10 w-full rounded-lg border border-border bg-stage-raised pl-10 pr-3 text-sm text-paper outline-none placeholder:text-paper-muted focus:border-ember"
                />
              </form>

              <div className="ml-auto flex shrink-0 items-center gap-3">
                <NotificationBell />
                <Link
                  to="/app/settings"
                  className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-white/5"
                  title="Your account"
                >
                  <Avatar
                    user={{
                      username: user?.username,
                      displayName: user?.profile?.displayName,
                      avatarUrl: user?.profile?.avatarUrl,
                    }}
                    size={32}
                  />
                  <span className="hidden max-w-[140px] truncate text-sm font-medium text-paper lg:inline">
                    {displayName}
                  </span>
                </Link>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">
              <Outlet />
            </div>
            {/* Stays here while you move between pages, so the music keeps playing */}
            <MusicDock />
          </div>
        </div>
      </ProfileCardProvider>
    </MusicProvider>
  );
}