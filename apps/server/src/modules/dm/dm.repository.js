import { prisma } from '../../config/prisma.js';

const userSelect = {
  id: true,
  username: true,
  presenceStatus: true,
  profile: { select: { displayName: true, avatarUrl: true } },
};

const conversationInclude = {
  userA: { select: userSelect },
  userB: { select: userSelect },
  messages: { orderBy: { createdAt: 'desc' }, take: 1 },
};

const orderPair = (a, b) => (a < b ? [a, b] : [b, a]);

export const dmRepository = {
  async areFriends(a, b) {
    const count = await prisma.friendship.count({
      where: {
        OR: [
          { userAId: a, userBId: b },
          { userAId: b, userBId: a },
        ],
      },
    });
    return count > 0;
  },

  findOrCreate(a, b) {
    const [userAId, userBId] = orderPair(a, b);
    return prisma.conversation.upsert({
      where: { userAId_userBId: { userAId, userBId } },
      update: {},
      create: { userAId, userBId },
      include: conversationInclude,
    });
  },

  findById: (id) =>
    prisma.conversation.findUnique({ where: { id }, include: conversationInclude }),

  listForUser: (userId) =>
    prisma.conversation.findMany({
      where: { OR: [{ userAId: userId }, { userBId: userId }] },
      orderBy: { lastMessageAt: 'desc' },
      include: conversationInclude,
    }),

  countUnread: (conversationId, userId, since) =>
    prisma.directMessage.count({
      where: {
        conversationId,
        senderId: { not: userId },
        ...(since ? { createdAt: { gt: since } } : {}),
      },
    }),

  async listMessages(conversationId, take = 50) {
    const rows = await prisma.directMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'desc' },
      take,
    });
    return rows.reverse();
  },

  async createMessage({ conversationId, senderId, content }) {
    const [message] = await prisma.$transaction([
      prisma.directMessage.create({ data: { conversationId, senderId, content } }),
      prisma.conversation.update({
        where: { id: conversationId },
        data: { lastMessageAt: new Date() },
      }),
    ]);
    return message;
  },

  markRead: (conversationId, isUserA) =>
    prisma.conversation.update({
      where: { id: conversationId },
      data: isUserA ? { userALastReadAt: new Date() } : { userBLastReadAt: new Date() },
    }),
};