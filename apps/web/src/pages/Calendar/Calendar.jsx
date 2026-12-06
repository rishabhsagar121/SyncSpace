import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Plus, Trash2, X } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import { selectCurrentUser } from '@/features/auth/authSlice';
import { useFriendsList } from '@/features/friends/hooks/useFriends';
import {
  useCalendarEvents,
  useCreateEvent,
  useDeleteEvent,
  usePendingInvites,
  useRespondToEvent,
} from '@/features/calendar/hooks/useCalendar';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MAX_INVITES = 20;

const STATUS_LABEL = { ACCEPTED: 'Accepted', REJECTED: 'Declined', PENDING: 'Pending' };
const STATUS_CLASS = {
  ACCEPTED: 'text-paper',
  REJECTED: 'text-ember-hot',
  PENDING: 'text-paper-muted',
};

const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString([], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

function errorText(err, fallback) {
  return err?.response?.data?.message || fallback;
}

function personName(person) {
  return person?.profile?.displayName || person?.username || 'Someone';
}

function EventModal({ onClose }) {
  const createEvent = useCreateEvent();
  const { data: friends = [], isLoading: friendsLoading } = useFriendsList();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [friendSearch, setFriendSearch] = useState('');
  const [selected, setSelected] = useState(() => new Set());
  const [error, setError] = useState('');

  const filteredFriends = friends.filter(({ user }) =>
    user.username.toLowerCase().includes(friendSearch.trim().toLowerCase())
  );

  const toggleFriend = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < MAX_INVITES) next.add(id);
      return next;
    });
  };

  const submit = () => {
    setError('');
    if (!title.trim()) return setError('Please enter a title');
    if (!date || !time) return setError('Please pick a date and time');
    const startsAt = new Date(`${date}T${time}`);
    if (Number.isNaN(startsAt.getTime())) return setError('Invalid date or time');
    if (startsAt.getTime() < Date.now()) return setError('Pick a time in the future');

    createEvent.mutate(
      {
        title: title.trim(),
        description: description.trim(),
        startsAt: startsAt.toISOString(),
        inviteeIds: [...selected],
      },
      {
        onSuccess: onClose,
        onError: (err) => setError(errorText(err, 'Could not create the event')),
      }
    );
  };

  const fieldClass =
    'w-full rounded-lg border border-border bg-stage-overlay px-3 py-2 text-sm text-paper outline-none focus:border-ember';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="surface max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl2 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-paper">Schedule session</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-paper-muted hover:text-paper"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs text-paper-muted">Title</label>
            <input
              className={fieldClass}
              value={title}
              maxLength={100}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Movie night"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-paper-muted">Details (optional)</label>
            <textarea
              className={fieldClass}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What are we watching?"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-paper-muted">Date</label>
              <input
                type="date"
                className={fieldClass}
                value={date}
                min={dayKey(new Date())}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-paper-muted">Time</label>
              <input
                type="time"
                className={fieldClass}
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-paper-muted">
              Invite friends ({selected.size} selected)
            </label>
            <input
              className={fieldClass}
              value={friendSearch}
              onChange={(e) => setFriendSearch(e.target.value)}
              placeholder="Search friends by name"
            />
            <div className="mt-2 max-h-44 space-y-1 overflow-y-auto">
              {friendsLoading && <div className="h-10 animate-pulse rounded-lg bg-stage-overlay" />}
              {!friendsLoading && friends.length === 0 && (
                <p className="px-1 text-sm text-paper-muted">
                  You have no friends yet. Add friends first from the Friends page.
                </p>
              )}
              {!friendsLoading && friends.length > 0 && filteredFriends.length === 0 && (
                <p className="px-1 text-sm text-paper-muted">No friend found with that name</p>
              )}
              {filteredFriends.map(({ friendshipId, user }) => {
                const isOn = selected.has(user.id);
                return (
                  <button
                    key={friendshipId}
                    type="button"
                    onClick={() => toggleFriend(user.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors ${
                      isOn ? 'bg-ember/15' : 'hover:bg-white/5'
                    }`}
                  >
                    <Avatar
                      name={user.username}
                      src={user.profile?.avatarUrl}
                      size="sm"
                      live={user.presenceStatus === 'ONLINE'}
                    />
                    <span className="min-w-0 flex-1 truncate text-sm text-paper">{user.username}</span>
                    {isOn && <Check className="h-4 w-4 text-ember" />}
                  </button>
                );
              })}
            </div>
          </div>

          {error && <p className="text-sm text-ember-hot">{error}</p>}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2 text-sm text-paper hover:bg-stage-overlay"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={createEvent.isPending}
            className="rounded-lg bg-ember px-4 py-2 text-sm font-semibold text-white hover:bg-ember-dim disabled:opacity-60"
          >
            {createEvent.isPending ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

function InvitationsBox() {
  const { data: invites = [] } = usePendingInvites();
  const respond = useRespondToEvent();
  const [error, setError] = useState('');

  if (invites.length === 0) return null;

  const answer = (eventId, accept) => {
    setError('');
    respond.mutate(
      { eventId, accept },
      { onError: (err) => setError(errorText(err, 'Could not send your answer')) }
    );
  };

  return (
    <div className="surface mb-4 rounded-xl2 p-4">
      <p className="text-sm font-semibold text-paper">
        Invitations
        <span className="ml-2 rounded-full bg-ember px-2 py-0.5 text-xs text-white">
          {invites.length}
        </span>
      </p>
      {error && <p className="mt-2 text-sm text-ember-hot">{error}</p>}
      <div className="mt-3 space-y-2">
        {invites.map((event) => (
          <div
            key={event.id}
            className="flex items-center gap-3 rounded-lg bg-stage-overlay px-3 py-2.5"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-paper">{event.title}</p>
              <p className="text-xs text-paper-muted">
                {personName(event.creator)} · {formatDate(event.startsAt)} at {formatTime(event.startsAt)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => answer(event.id, true)}
              disabled={respond.isPending}
              className="rounded-lg bg-ember px-3 py-1.5 text-xs font-semibold text-white hover:bg-ember-dim disabled:opacity-60"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => answer(event.id, false)}
              disabled={respond.isPending}
              className="rounded-lg border border-border px-3 py-1.5 text-xs text-paper hover:bg-stage disabled:opacity-60"
            >
              Reject
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Calendar() {
  const me = useSelector(selectCurrentUser);
  const { data: events = [], isLoading, isError } = useCalendarEvents();
  const removeEvent = useDeleteEvent();

  const [activeTab, setActiveTab] = useState('upcoming');
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedKey, setSelectedKey] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const eventsByDay = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      const key = dayKey(new Date(e.startsAt));
      (map[key] = map[key] || []).push(e);
    });
    return map;
  }, [events]);

  const now = Date.now();
  const visible = useMemo(() => {
    let list = events.filter((e) =>
      activeTab === 'upcoming'
        ? new Date(e.startsAt).getTime() >= now
        : new Date(e.startsAt).getTime() < now
    );
    if (selectedKey) list = list.filter((e) => dayKey(new Date(e.startsAt)) === selectedKey);
    if (activeTab === 'past') list = [...list].reverse();
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, activeTab, selectedKey]);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const leadingBlanks = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const todayKey = dayKey(new Date());

  const cells = [];
  for (let i = 0; i < leadingBlanks; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(year, monthIndex, d));

  const monthLabel = month.toLocaleDateString([], { month: 'long', year: 'numeric' });

  const handleDelete = (eventId) => {
    if (!window.confirm('Delete this event?')) return;
    setDeleteError('');
    removeEvent.mutate(eventId, {
      onError: (err) => setDeleteError(errorText(err, 'Could not delete the event')),
    });
  };

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-stage p-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-paper">Watch Party Calendar</h1>
          <p className="mt-1 text-sm text-paper-muted">
            Plan and coordinate upcoming synchronized streaming sessions with friends.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-ember px-4 py-2 text-sm font-semibold text-white hover:bg-ember-dim"
        >
          <Plus className="h-4 w-4" /> Schedule session
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="surface h-fit rounded-xl2 p-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}
              className="rounded-lg p-1.5 text-paper-muted hover:bg-stage-overlay hover:text-paper"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <p className="text-sm font-semibold text-paper">{monthLabel}</p>
            <button
              type="button"
              onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}
              className="rounded-lg p-1.5 text-paper-muted hover:bg-stage-overlay hover:text-paper"
              aria-label="Next month"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-paper-muted">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, i) => {
              if (!cell) return <div key={`blank-${i}`} />;
              const key = dayKey(cell);
              const hasEvents = Boolean(eventsByDay[key]);
              const isSelected = selectedKey === key;
              const isToday = key === todayKey;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedKey(isSelected ? null : key)}
                  className={`relative flex h-10 items-center justify-center rounded-lg text-sm transition-colors ${
                    isSelected
                      ? 'bg-ember text-white'
                      : isToday
                      ? 'border border-ember text-paper'
                      : 'text-paper hover:bg-stage-overlay'
                  }`}
                >
                  {cell.getDate()}
                  {hasEvents && (
                    <span
                      className={`absolute bottom-1 h-1 w-1 rounded-full ${
                        isSelected ? 'bg-white' : 'bg-ember-hot'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          <InvitationsBox />

          <div className="flex gap-2 border-b border-border pb-3">
            {[
              ['upcoming', 'Upcoming events'],
              ['past', 'Past parties'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  activeTab === id ? 'bg-ember/10 text-ember' : 'text-paper-muted hover:text-paper'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {selectedKey && (
            <div className="mt-3 flex items-center gap-2 text-sm text-paper-muted">
              Showing {formatDate(`${selectedKey}T00:00`)}
              <button
                type="button"
                onClick={() => setSelectedKey(null)}
                className="text-ember hover:underline"
              >
                Clear
              </button>
            </div>
          )}

          {deleteError && <p className="mt-3 text-sm text-ember-hot">{deleteError}</p>}
          {isError && (
            <p className="mt-3 text-sm text-ember-hot">
              Could not load events. The server may be waking up, try again in a minute.
            </p>
          )}

          {isLoading && (
            <div className="mt-4 space-y-3">
              {[0, 1].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl2 bg-stage-overlay" />
              ))}
            </div>
          )}

          {!isLoading && !isError && visible.length === 0 && (
            <div className="mt-10 flex flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-stage-raised">
                <CalendarDays className="h-8 w-8 text-ember" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-paper">
                {activeTab === 'upcoming' ? 'No scheduled watch parties yet' : 'No past parties yet'}
              </h3>
              <p className="mt-1 max-w-sm text-sm text-paper-muted">
                Pick a date and plan a movie night, episode or music listening party.
              </p>
            </div>
          )}

          <div className="mt-4 space-y-3">
            {visible.map((event) => {
              const isMine = event.creatorId === me?.id;
              return (
                <div key={event.id} className="surface flex items-start gap-3 rounded-xl2 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stage-overlay">
                    <Clock className="h-5 w-5 text-ember" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-paper">{event.title}</p>
                    <p className="mt-0.5 text-xs text-paper-muted">
                      {formatDate(event.startsAt)} at {formatTime(event.startsAt)}
                    </p>
                    {event.description && (
                      <p className="mt-1 text-sm text-paper-muted">{event.description}</p>
                    )}
                    <p className="mt-1 text-xs text-paper-muted">
                      {isMine ? 'Created by you' : `By ${personName(event.creator)}`}
                    </p>
                    {event.invitees?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {event.invitees.map((inv) => (
                          <span
                            key={inv.id}
                            className={`rounded-full bg-stage-overlay px-2 py-0.5 text-xs ${
                              STATUS_CLASS[inv.status] || 'text-paper-muted'
                            }`}
                          >
                            {personName(inv.user)} · {STATUS_LABEL[inv.status] || inv.status}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {isMine && (
                    <button
                      type="button"
                      onClick={() => handleDelete(event.id)}
                      className="rounded-lg p-2 text-paper-muted hover:bg-stage-overlay hover:text-ember-hot"
                      aria-label="Delete event"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {modalOpen && <EventModal onClose={() => setModalOpen(false)} />}
    </div>
  );
}