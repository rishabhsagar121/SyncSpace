// apps/web/src/features/notifications/components/NotificationBell.jsx
import { useEffect, useState } from 'react';
import { Bell, UserPlus, UserCheck, CalendarDays } from 'lucide-react';
import { useNotifications } from '../hooks/useNotifications';
import { usePendingInvites, useRespondToEvent } from '@/features/calendar/hooks/useCalendar';

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function NotificationRow({ notification, onRead, pendingEventIds }) {
  const { type, payload, isRead, createdAt, id } = notification;
  const respond = useRespondToEvent();
  const [answerError, setAnswerError] = useState('');

  const canAnswer = type === 'EVENT_INVITE' && pendingEventIds.has(payload.eventId);

  const Icon =
    type === 'FRIEND_REQUEST'
      ? UserPlus
      : type === 'EVENT_INVITE' || type === 'EVENT_REMINDER' || type === 'EVENT_RESPONSE'
      ? CalendarDays
      : UserCheck;

  const text =
    type === 'FRIEND_REQUEST'
      ? `${payload.fromUsername || 'Someone'} sent you a friend request`
      : type === 'FRIEND_ACCEPTED'
      ? `${payload.fromUsername || 'Someone'} accepted your friend request`
      : type === 'EVENT_INVITE'
      ? `${payload.fromName || 'A friend'} invited you to ${payload.title || 'an event'}`
      : type === 'EVENT_REMINDER'
      ? `${payload.title || 'Your event'} is starting soon`
      : type === 'EVENT_RESPONSE'
      ? `${payload.fromName || 'A friend'} ${payload.accepted ? 'accepted' : 'declined'} ${
          payload.title || 'your event'
        }`
      : 'New notification';

  const answer = (accept) => {
    setAnswerError('');
    respond.mutate(
      { eventId: payload.eventId, accept },
      {
        onSuccess: () => {
          if (!isRead) onRead(id);
        },
        onError: (err) =>
          setAnswerError(err?.response?.data?.message || 'Could not send your answer'),
      }
    );
  };

  const content = (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stage-overlay">
        <Icon className="h-4 w-4 text-ember" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-paper">{text}</p>
        <p className="mt-0.5 text-xs text-paper-muted">{timeAgo(createdAt)}</p>
      </div>
      {!isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ember-hot" />}
    </div>
  );

  if (canAnswer) {
    return (
      <div className={`rounded-lg px-3 py-2.5 hover:bg-white/5 ${isRead ? 'opacity-80' : ''}`}>
        {content}
        <div className="mt-2 flex gap-2 pl-11">
          <button
            type="button"
            onClick={() => answer(true)}
            disabled={respond.isPending}
            className="rounded-lg bg-ember px-3 py-1.5 text-xs font-semibold text-white hover:bg-ember-dim disabled:opacity-60"
          >
            Accept
          </button>
          <button
            type="button"
            onClick={() => answer(false)}
            disabled={respond.isPending}
            className="rounded-lg border border-border px-3 py-1.5 text-xs text-paper hover:bg-stage-overlay disabled:opacity-60"
          >
            Reject
          </button>
        </div>
        {answerError && <p className="mt-1 pl-11 text-xs text-ember-hot">{answerError}</p>}
      </div>
    );
  }

  return (
    <button
      onClick={() => !isRead && onRead(id)}
      className={`w-full rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-white/5 ${
        isRead ? 'opacity-60' : ''
      }`}
    >
      {content}
    </button>
  );
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { notifications, loading, unreadCount, markRead, markAllRead } = useNotifications();
  const { data: pendingEvents = [], refetch: refetchPending } = usePendingInvites();

  const pendingEventIds = new Set(pendingEvents.map((e) => e.id));
  const latestId = notifications[0]?.id;

  useEffect(() => {
    refetchPending();
  }, [open, latestId, refetchPending]);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-paper-muted hover:bg-stage-overlay hover:text-paper"
        aria-label="Notifications"
      >
        <Bell className="h-4.5 w-4.5" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-ember-hot px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="surface absolute right-0 top-12 z-40 max-h-[420px] w-80 overflow-y-auto rounded-xl2 p-2 shadow-card">
            <div className="flex items-center justify-between px-2 py-1.5">
              <p className="text-sm font-semibold text-paper">Notifications</p>
              {unreadCount > 0 && (
                <button
                  onClick={() => markAllRead()}
                  className="text-xs text-ember hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>

            {loading && (
              <div className="space-y-2 p-2">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-12 animate-pulse rounded-lg bg-stage-overlay" />
                ))}
              </div>
            )}

            {!loading && notifications.length === 0 && (
              <p className="px-3 py-6 text-center text-sm text-paper-muted">You're all caught up</p>
            )}

            {notifications.map((n) => (
              <NotificationRow
                key={n.id}
                notification={n}
                onRead={markRead}
                pendingEventIds={pendingEventIds}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}