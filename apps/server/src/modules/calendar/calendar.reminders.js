import { prisma } from '../../config/prisma.js';
import { logger } from '../../config/logger.js';
import { notificationService } from '../notifications/notification.service.js';

const CHECK_EVERY_MS = 60 * 1000;
const REMIND_BEFORE_MS = 10 * 60 * 1000;
const LATE_GRACE_MS = 30 * 60 * 1000;

let timer = null;
let running = false;

async function checkReminders() {
  if (running) return;
  running = true;
  try {
    const now = Date.now();
    const events = await prisma.calendarEvent.findMany({
      where: {
        reminderSentAt: null,
        startsAt: {
          gte: new Date(now - LATE_GRACE_MS),
          lte: new Date(now + REMIND_BEFORE_MS),
        },
      },
      include: { invitees: { where: { status: 'ACCEPTED' } } },
    });

    for (const event of events) {
      // Claim the event first so a reminder is never sent twice.
      const claimed = await prisma.calendarEvent.updateMany({
        where: { id: event.id, reminderSentAt: null },
        data: { reminderSentAt: new Date() },
      });
      if (claimed.count === 0) continue;

      const userIds = [event.creatorId, ...event.invitees.map((i) => i.userId)];
      await Promise.all(
        userIds.map((userId) =>
          notificationService
            .create(userId, 'EVENT_REMINDER', {
              eventId: event.id,
              title: event.title,
              startsAt: event.startsAt,
            })
            .catch(() => null)
        )
      );
    }
  } catch (err) {
    logger.error(`Reminder check failed: ${err.message}`);
  } finally {
    running = false;
  }
}

export function startReminderJob() {
  if (timer) return;
  timer = setInterval(checkReminders, CHECK_EVERY_MS);
  checkReminders();
  logger.info('Calendar reminder job started');
}

export function stopReminderJob() {
  if (timer) clearInterval(timer);
  timer = null;
}