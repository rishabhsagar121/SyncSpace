import { calendarService } from './calendar.service.js';
import { catchAsync } from '../../utils/catchAsync.js';

export const calendarController = {
  list: catchAsync(async (req, res) => {
    const events = await calendarService.list(req.user.id, {
      from: req.query.from,
      to: req.query.to,
    });
    res.json({ success: true, data: { events } });
  }),

  invites: catchAsync(async (req, res) => {
    const events = await calendarService.pendingInvites(req.user.id);
    res.json({ success: true, data: { events } });
  }),

  create: catchAsync(async (req, res) => {
    const event = await calendarService.create(req.user.id, req.body);
    res.status(201).json({ success: true, data: { event } });
  }),

  respond: catchAsync(async (req, res) => {
    const accept = req.body?.accept === true || req.body?.accept === 'true';
    const result = await calendarService.respond(req.user.id, req.params.id, accept);
    res.json({ success: true, data: result });
  }),

  remove: catchAsync(async (req, res) => {
    const result = await calendarService.remove(req.user.id, req.params.id);
    res.json({ success: true, data: result });
  }),
};