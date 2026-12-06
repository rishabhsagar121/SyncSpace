// apps/web/src/features/dm/hooks/useDm.js
import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getSocket } from '@/lib/socket';
import { dmApi } from '../api/dmApi';

const DM_MESSAGE = 'dm:message';

export function useConversations() {
  return useQuery({
    queryKey: ['dm', 'conversations'],
    queryFn: dmApi.conversations,
  });
}

export function useDmMessages(conversationId) {
  return useQuery({
    queryKey: ['dm', 'messages', conversationId],
    queryFn: () => dmApi.messages(conversationId),
    enabled: Boolean(conversationId),
  });
}

export function useStartConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dmApi.start,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dm', 'conversations'] });
    },
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ conversationId, content }) => dmApi.send(conversationId, content),
    onSuccess: (message) => {
      queryClient.setQueryData(['dm', 'messages', message.conversationId], (prev) => {
        if (!prev) return prev;
        return prev.some((m) => m.id === message.id) ? prev : [...prev, message];
      });
      queryClient.invalidateQueries({ queryKey: ['dm', 'conversations'] });
    },
  });
}

export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dmApi.markRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dm', 'conversations'] });
    },
  });
}

// Listens for new private messages while the person is logged in.
export function useDmRealtime() {
  const queryClient = useQueryClient();
  const socket = getSocket();

  useEffect(() => {
    const onMessage = (message) => {
      queryClient.setQueryData(['dm', 'messages', message.conversationId], (prev) => {
        if (!prev) return prev;
        return prev.some((m) => m.id === message.id) ? prev : [...prev, message];
      });
      queryClient.invalidateQueries({ queryKey: ['dm', 'conversations'] });
    };

    socket.on(DM_MESSAGE, onMessage);
    return () => socket.off(DM_MESSAGE, onMessage);
  }, [socket, queryClient]);
}