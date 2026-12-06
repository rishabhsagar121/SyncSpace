import { prisma } from '../../config/prisma.js';

const userSelect = {
  id: true,
  username: true,
  profile: { select: { displayName: true, avatarUrl: true } },
};

const include = {
  creator: { select: userSelect },
  invitees: { include: { user: { select: userSelect } } },
};

export const calendarRepository = {
  create: ({ creatorId, title, description, startsAt, inviteeIds }) =>
    prisma.calendarEvent.create({
      data: {
        creatorId,
        title,
        description,
        startsAt,
        invitees: { create: inviteeIds.map((userId) => ({ userId })) },
      },
      include,
    }),

  // Events I created, plus events where I accepted the invite.
  listForUser: (userId, from, to) =>
    prisma.calendarEvent.findMany({
      where: {
        ...(from || to
          ? { startsAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } }
          : {}),
        OR: [
          { creatorId: userId },
          { invitees: { some: { userId, status: 'ACCEPTED' } } },
        ],
      },
      orderBy: { startsAt: 'asc' },
      include,
    }),

  // Invites waiting for my answer (future events only).
  listPendingInvites: (userId) =>
    prisma.calendarEventInvitee.findMany({
      where: {
        userId,
        status: 'PENDING',
        event: { startsAt: { gte: new Date() } },
      },
      orderBy: { event: { startsAt: 'asc' } },
      include: { event: { include } },
    }),

  findById: (id) => prisma.calendarEvent.findUnique({ where: { id }, include }),

  setInviteStatus: (inviteId, status) =>
    prisma.calendarEventInvitee.update({
      where: { id: inviteId },
      data: { status, respondedAt: new Date() },
    }),

  remove: (id) => prisma.calendarEvent.delete({ where: { id } }),

  async friendIdsAmong(userId, candidateIds) {
    if (candidateIds.length === 0) return [];
    const rows = await prisma.friendship.findMany({
      where: {
        OR: [
          { userAId: userId, userBId: { in: candidateIds } },
          { userBId: userId, userAId: { in: candidateIds } },
        ],
      },
    });
    return rows.map((r) => (r.userAId === userId ? r.userBId : r.userAId));
  },
};