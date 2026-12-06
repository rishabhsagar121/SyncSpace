import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { ArrowLeft, MessageCircle, Search, Send } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import { selectCurrentUser } from '@/features/auth/authSlice';
import { useFriendsList } from '@/features/friends/hooks/useFriends';
import {
  useConversations,
  useDmMessages,
  useMarkRead,
  useSendMessage,
  useStartConversation,
} from '@/features/dm/hooks/useDm';

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

function dayLabel(iso) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (sameDay(iso, new Date())) return 'Today';
  if (sameDay(iso, yesterday)) return 'Yesterday';
  return new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
}

function clockTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function listTime(iso) {
  return sameDay(iso, new Date())
    ? clockTime(iso)
    : new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short' });
}

function ChatPane({ conversation, meId, onBack }) {
  const { data: messages = [], isLoading, isError } = useDmMessages(conversation.id);
  const send = useSendMessage();
  const markRead = useMarkRead();

  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const lastId = messages[messages.length - 1]?.id;
  const other = conversation.other;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [lastId, conversation.id]);

  useEffect(() => {
    if (lastId) markRead.mutate(conversation.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation.id, lastId]);

  const submit = async () => {
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    setError('');
    try {
      await send.mutateAsync({ conversationId: conversation.id, content });
      setText('');
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not send the message');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg p-1.5 text-paper-muted hover:text-paper md:hidden"
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <Avatar
          name={other.displayName}
          src={other.avatarUrl}
          size="sm"
          live={other.presenceStatus === 'ONLINE'}
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-paper">{other.displayName}</p>
          <p className="text-xs text-paper-muted">
            {other.presenceStatus === 'ONLINE' ? 'Online' : 'Offline'}
          </p>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {isLoading && <div className="h-10 w-1/2 animate-pulse rounded-2xl bg-stage-overlay" />}
        {isError && (
          <p className="text-sm text-ember-hot">
            Could not load messages. The server may be waking up, try again in a minute.
          </p>
        )}
        {!isLoading && !isError && messages.length === 0 && (
          <p className="mt-10 text-center text-sm text-paper-muted">
            No messages yet. Say hi to {other.displayName}!
          </p>
        )}

        <div className="space-y-1.5">
          {messages.map((m, i) => {
            const showDay = i === 0 || !sameDay(messages[i - 1].createdAt, m.createdAt);
            const mine = m.senderId === meId;
            return (
              <div key={m.id}>
                {showDay && (
                  <div className="my-3 text-center text-xs text-paper-muted">
                    {dayLabel(m.createdAt)}
                  </div>
                )}
                <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                      mine ? 'bg-ember text-white' : 'bg-stage-overlay text-paper'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.content}</p>
                    <p
                      className={`mt-0.5 text-[10px] ${
                        mine ? 'text-white/70' : 'text-paper-muted'
                      }`}
                    >
                      {clockTime(m.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-border p-3">
        {error && <p className="mb-2 text-xs text-ember-hot">{error}</p>}
        <div className="flex items-center gap-2">
          <input
            value={text}
            maxLength={2000}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={`Message ${other.displayName}`}
            className="h-10 flex-1 rounded-full border border-border bg-stage-raised px-4 text-sm text-paper outline-none placeholder:text-paper-muted/60 focus:border-ember"
          />
          <button
            type="button"
            onClick={submit}
            disabled={sending || !text.trim()}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-ember text-white hover:bg-ember-dim disabled:opacity-50"
            aria-label="Send"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
}

export default function Messages() {
  const me = useSelector(selectCurrentUser);
  const { data: conversations = [], isLoading, isError } = useConversations();
  const { data: friends = [] } = useFriendsList();
  const startConversation = useStartConversation();

  const [activeConv, setActiveConv] = useState(null);
  const [search, setSearch] = useState('');
  const [startError, setStartError] = useState('');

  const q = search.trim().toLowerCase();

  const filteredConversations = conversations.filter(
    (c) =>
      !q ||
      c.other.displayName.toLowerCase().includes(q) ||
      c.other.username.toLowerCase().includes(q)
  );

  const chattingWith = new Set(conversations.map((c) => c.other.id));
  const friendsToStart = friends.filter(({ user }) => {
    if (chattingWith.has(user.id)) return false;
    if (!q) return conversations.length === 0;
    return (
      user.username.toLowerCase().includes(q) ||
      (user.profile?.displayName || '').toLowerCase().includes(q)
    );
  });

  const active = conversations.find((c) => c.id === activeConv?.id) || activeConv;

  const handleStart = async (userId) => {
    setStartError('');
    try {
      const conversation = await startConversation.mutateAsync(userId);
      setActiveConv(conversation);
      setSearch('');
    } catch (err) {
      setStartError(err?.response?.data?.message || 'Could not start the chat');
    }
  };

  return (
    <div className="flex h-full min-h-0 bg-stage pb-14 md:pb-0">
      <div
        className={`${
          active ? 'hidden md:flex' : 'flex'
        } w-full shrink-0 flex-col border-r border-border md:w-80 lg:w-96`}
      >
        <div className="border-b border-border p-4">
          <h1 className="font-display text-xl font-bold text-paper">Messages</h1>
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-paper-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name"
              className="h-10 w-full rounded-full border border-border bg-stage-raised pl-9 pr-4 text-sm text-paper outline-none placeholder:text-paper-muted/60 focus:border-ember"
            />
          </div>
          {startError && <p className="mt-2 text-xs text-ember-hot">{startError}</p>}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {isLoading && (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-stage-overlay" />
              ))}
            </div>
          )}
          {isError && (
            <p className="px-2 py-3 text-sm text-ember-hot">
              Could not load chats. The server may be waking up, try again in a minute.
            </p>
          )}

          {filteredConversations.map((c) => {
            const isActive = active?.id === c.id;
            const preview = c.lastMessage
              ? `${c.lastMessage.senderId === me?.id ? 'You: ' : ''}${c.lastMessage.content}`
              : 'No messages yet';
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveConv(c)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  isActive ? 'bg-ember/15' : 'hover:bg-white/5'
                }`}
              >
                <Avatar
                  name={c.other.displayName}
                  src={c.other.avatarUrl}
                  size="sm"
                  live={c.other.presenceStatus === 'ONLINE'}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-paper">{c.other.displayName}</p>
                    {c.lastMessage && (
                      <span className="shrink-0 text-[11px] text-paper-muted">
                        {listTime(c.lastMessage.createdAt)}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-paper-muted">{preview}</p>
                </div>
                {c.unreadCount > 0 && (
                  <span className="flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-ember px-1.5 text-[11px] font-bold text-white">
                    {c.unreadCount > 9 ? '9+' : c.unreadCount}
                  </span>
                )}
              </button>
            );
          })}

          {!isLoading && q && filteredConversations.length === 0 && friendsToStart.length === 0 && (
            <p className="px-2 py-4 text-center text-sm text-paper-muted">
              No friend found with that name
            </p>
          )}

          {friendsToStart.length > 0 && (
            <div className="mt-3">
              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-paper-muted">
                Start a chat
              </p>
              {friendsToStart.map(({ friendshipId, user }) => (
                <button
                  key={friendshipId}
                  type="button"
                  onClick={() => handleStart(user.id)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-white/5"
                >
                  <Avatar
                    name={user.username}
                    src={user.profile?.avatarUrl}
                    size="sm"
                    live={user.presenceStatus === 'ONLINE'}
                  />
                  <span className="min-w-0 flex-1 truncate text-sm text-paper">
                    {user.profile?.displayName || user.username}
                  </span>
                </button>
              ))}
            </div>
          )}

          {!isLoading && conversations.length === 0 && friends.length === 0 && (
            <p className="px-2 py-6 text-center text-sm text-paper-muted">
              You have no friends yet. Add friends first from the Friends page.
            </p>
          )}
        </div>
      </div>

      <div className={`${active ? 'flex' : 'hidden md:flex'} min-w-0 flex-1 flex-col`}>
        {active ? (
          <ChatPane
            key={active.id}
            conversation={active}
            meId={me?.id}
            onBack={() => setActiveConv(null)}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-stage-raised">
              <MessageCircle className="h-8 w-8 text-ember" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-paper">Your messages</h3>
            <p className="mt-1 max-w-xs text-sm text-paper-muted">
              Pick a chat on the left, or search a friend by name to start one.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}