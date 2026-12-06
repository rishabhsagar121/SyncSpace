import { calendarRepository } from './calendar.repository.js';
import { notificationService } from '../notifications/notification.service.js';
import { AppError } from '../../utils/AppError.js';

export const calendarService = {
  async create(userId, body) {
    const title = String(body.title || '').trim();
    const description = body.description ? String(body.description).trim() : null;
    const startsAt = new Date(body.startsAt);

    if (title.length < 1 || title.length > 100) {
      throw AppError.badRequest('Title must be 1 to 100 characters');
    }
    if (Number.isNaN(startsAt.getTime())) {
      throw AppError.badRequest('Invalid date or time');
    }
    if (startsAt.getTime() < Date.now()) {
      throw AppError.badRequest('Pick a time in the future');
    }

    const requested = Array.isArray(body.inviteeIds) ? body.inviteeIds : [];
    const uniqueIds = [...new Set(requested.map(String))]
      .filter((id) => id !== userId)
      .slice(0, 20);

    const friendIds = await calendarRepository.friendIdsAmong(userId, uniqueIds);
    if (friendIds.length !== uniqueIds.length) {
      throw AppError.badRequest('You can only invite your friends');
    }

    const event = await calendarRepository.create({
      creatorId: userId,
      title,
      description,
      startsAt,
      inviteeIds: friendIds,
    });

    const creatorName = event.creator.profile?.displayName || event.creator.username;
    await Promise.all(
      friendIds.map((id) =>
        notificationService
          .create(id, 'EVENT_INVITE', {
            eventId: event.id,
            title: event.title,
            startsAt: event.startsAt,
            fromUserId: userId,
            fromName: creatorName,
          })
          .catch(() => null)
      )
    );

    return event;
  },

  async list(userId, { from, to }) {
    const fromDate = from ? new Date(from) : null;
    const toDate = to ? new Date(to) : null;
    return calendarRepository.listForUser(
      userId,
      fromDate && !Number.isNaN(fromDate.getTime()) ? fromDate : null,
      toDate && !Number.isNaN(toDate.getTime()) ? toDate : null
    );
  },

  async pendingInvites(userId) {
    const invites = await calendarRepository.listPendingInvites(userId);
    return invites.map((i) => i.event);
  },

  async respond(userId, eventId, accept) {
    const event = await calendarRepository.findById(eventId);
    if (!event) throw AppError.notFound('Event not found');

    const invite = event.invitees.find((i) => i.userId === userId);
    if (!invite) throw AppError.forbidden('You are not invited to this event');

    if (new Date(event.startsAt).getTime() < Date.now()) {
      throw AppError.badRequest('This event has already started');
    }

    const status = accept ? 'ACCEPTED' : 'REJECTED';
    if (invite.status !== status) {
      await calendarRepository.setInviteStatus(invite.id, status);

      const responderName = invite.user.profile?.displayName || invite.user.username;
      await notificationService
        .create(event.creatorId, 'EVENT_RESPONSE', {
          eventId: event.id,
          title: event.title,
          fromUserId: userId,
          fromName: responderName,
          accepted: accept,
        })
        .catch(() => null);
    }

    return { status };
  },

  async remove(userId, eventId) {
    const event = await calendarRepository.findById(eventId);
    if (!event) throw AppError.notFound('Event not found');
    if (event.creatorId !== userId) throw AppError.forbidden('Only the creator can delete this event');
    await calendarRepository.remove(eventId);
    return { deleted: true };
  },
};