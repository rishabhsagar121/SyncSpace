// apps/web/src/features/calendar/hooks/useCalendar.js
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { calendarApi } from '../api/calendarApi';

export function useCalendarEvents() {
  return useQuery({
    queryKey: ['calendar-events'],
    queryFn: calendarApi.list,
  });
}

export function usePendingInvites() {
  return useQuery({
    queryKey: ['calendar-invites'],
    queryFn: calendarApi.invites,
  });
}

function refreshAll(queryClient) {
  queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
  queryClient.invalidateQueries({ queryKey: ['calendar-invites'] });
  queryClient.invalidateQueries({ queryKey: ['notifications'] });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: calendarApi.create,
    onSuccess: () => refreshAll(queryClient),
  });
}

export function useRespondToEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, accept }) => calendarApi.respond(eventId, accept),
    onSuccess: () => refreshAll(queryClient),
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: calendarApi.remove,
    onSuccess: () => refreshAll(queryClient),
  });
}