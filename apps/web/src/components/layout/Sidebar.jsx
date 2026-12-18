// apps/web/src/components/layout/Sidebar.jsx
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  CalendarDays,
  DoorOpen,
  Film,
  Home,
  LogOut,
  MessageCircle,
  Plus,
  Settings,
  Users,
} from 'lucide-react';
import SyncPulse from '@/components/brand/SyncPulse';
import Avatar from '@/components/ui/Avatar';
import CreateRoomModal from '@/features/rooms/components/CreateRoomModal';
import { selectCurrentUser } from '@/features/auth/authSlice';
import { useLogout } from '@/features/auth/hooks/useAuth';
import { useConversations, useDmRealtime } from '@/features/dm/hooks/useDm';

const NAV_ITEMS = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/movies', label: 'Movies', icon: Film },
  { to: '/app/rooms', label: 'Rooms', icon: DoorOpen },
  { to: '/app/friends', label: 'Friends', icon: Users },
  { to: '/app/messages', label: 'Messages', icon: MessageCircle },
  { to: '/app/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const user = useSelector(selectCurrentUser);
  const navigate = useNavigate();
  const logout = useLogout();
  const [createOpen, setCreateOpen] = useState(false);

  useDmRealtime();
  const { data: conversations = [] } = useConversations();
  const unreadMessages = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);

  return (
    <>
      {/* Computers and tablets: side menu */}
      <aside className="hidden h-full w-60 shrink-0 flex-col border-r border-border bg-stage md:flex lg:w-64">
        <button onClick={() => navigate('/app')} className="flex items-center gap-2.5 px-5 py-5">
          <SyncPulse size={26} />
          <span className="font-display text-xl font-extrabold tracking-tight text-paper">
            Sync<span className="text-ember">Space</span>
          </span>
        </button>

        <nav className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-ember/15 text-white' : 'text-paper hover:bg-white/5'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute inset-y-2 left-0 w-1 rounded-r bg-ember" />}
                  <Icon className={`h-5 w-5 ${isActive ? 'text-ember' : 'text-paper'}`} />
                  {label}
                  {to === '/app/messages' && unreadMessages > 0 && (
                    <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-ember px-1.5 text-[11px] font-bold text-white">
                      {unreadMessages > 9 ? '9+' : unreadMessages}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-ember px-3 py-2.5 text-sm font-semibold text-ember transition-colors hover:bg-ember hover:text-white"
          >
            <Plus className="h-4 w-4" /> Create Room
          </button>
        </div>

        <div className="border-t border-border px-3 py-4">
          <div className="flex items-center gap-3 rounded-lg px-2 py-2">
            <Avatar
              user={{
                username: user?.username,
                displayName: user?.profile?.displayName,
                avatarUrl: user?.profile?.avatarUrl,
              }}
              size={36}
              live
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-paper">
                {user?.profile?.displayName || user?.username}
              </p>
              <p className="text-xs text-paper-muted">Online</p>
            </div>
            <button
              onClick={() => logout.mutate()}
              className="flex h-8 w-8 items-center justify-center rounded-md text-paper-muted hover:bg-white/5 hover:text-paper"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Phones: menu at the bottom of the screen */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-stretch border-t border-border bg-stage md:hidden">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={label}
            className={({ isActive }) =>
              `relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                isActive ? 'text-ember' : 'text-paper-muted'
              }`
            }
          >
            <Icon className="h-5 w-5" />
            {label}
            {to === '/app/messages' && unreadMessages > 0 && (
              <span className="absolute right-3 top-1.5 h-2 w-2 rounded-full bg-ember" />
            )}
          </NavLink>
        ))}
        <button
          onClick={() => logout.mutate()}
          aria-label="Log out"
          className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-paper-muted"
        >
          <LogOut className="h-5 w-5" />
          Log out
        </button>
      </nav>

      <CreateRoomModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </>
  );
}