import { dmRepository } from './dm.repository.js';
import { domainEvents } from '../../utils/domainEvents.js';
import { AppError } from '../../utils/AppError.js';

const MAX_LENGTH = 2000;

function shapeUser(user) {
  return {
    id: user.id,
    username: user.username,
    displayName: user.profile?.displayName || user.username,
    avatarUrl: user.profile?.avatarUrl || null,
    presenceStatus: user.presenceStatus,
  };
}

function shapeMessage(message) {
  return {
    id: message.id,
    conversationId: message.conversationId,
    senderId: message.senderId,
    content: message.content,
    createdAt: message.createdAt,
  };
}

async function shapeConversation(conversation, userId) {
  const isA = conversation.userAId === userId;
  const other = isA ? conversation.userB : conversation.userA;
  const lastReadAt = isA ? conversation.userALastReadAt : conversation.userBLastReadAt;
  const unreadCount = await dmRepository.countUnread(conversation.id, userId, lastReadAt);
  const last = conversation.messages?.[0] ?? null;

  return {
    id: conversation.id,
    other: shapeUser(other),
    lastMessage: last
      ? { content: last.content, senderId: last.senderId, createdAt: last.createdAt }
      : null,
    lastMessageAt: conversation.lastMessageAt,
    unreadCount,
  };
}

async function loadForParticipant(conversationId, userId) {
  const conversation = await dmRepository.findById(conversationId);
  if (!conversation) throw AppError.notFound('Conversation not found');
  if (conversation.userAId !== userId && conversation.userBId !== userId) {
    throw AppError.forbidden('This is not your conversation');
  }
  return conversation;
}

export const dmService = {
  async list(userId) {
    const conversations = await dmRepository.listForUser(userId);
    return Promise.all(conversations.map((c) => shapeConversation(c, userId)));
  },

  async start(userId, otherUserId) {
    const otherId = String(otherUserId || '');
    if (!otherId || otherId === userId) throw AppError.badRequest('Pick a friend to chat with');

    const friends = await dmRepository.areFriends(userId, otherId);
    if (!friends) throw AppError.forbidden('You can only message your friends');

    const conversation = await dmRepository.findOrCreate(userId, otherId);
    return shapeConversation(conversation, userId);
  },

  async messages(userId, conversationId) {
    await loadForParticipant(conversationId, userId);
    const rows = await dmRepository.listMessages(conversationId);
    return rows.map(shapeMessage);
  },

  async send(userId, conversationId, content) {
    const text = String(content || '').trim();
    if (!text) throw AppError.badRequest('Message is empty');
    if (text.length > MAX_LENGTH) {
      throw AppError.badRequest(`Message is too long (max ${MAX_LENGTH} characters)`);
    }

    const conversation = await loadForParticipant(conversationId, userId);
    const otherId = conversation.userAId === userId ? conversation.userBId : conversation.userAId;

    const friends = await dmRepository.areFriends(userId, otherId);
    if (!friends) throw AppError.forbidden('You can only message your friends');

    const created = await dmRepository.createMessage({
      conversationId,
      senderId: userId,
      content: text,
    });
    const message = shapeMessage(created);

    domainEvents.emit('dm:message', {
      userIds: [conversation.userAId, conversation.userBId],
      message,
    });

    return message;
  },

  async markRead(userId, conversationId) {
    const conversation = await loadForParticipant(conversationId, userId);
    await dmRepository.markRead(conversationId, conversation.userAId === userId);
    return { read: true };
  },
};