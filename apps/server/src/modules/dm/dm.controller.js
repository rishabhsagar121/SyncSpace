import { dmService } from './dm.service.js';
import { catchAsync } from '../../utils/catchAsync.js';

export const dmController = {
  list: catchAsync(async (req, res) => {
    const conversations = await dmService.list(req.user.id);
    res.json({ success: true, data: { conversations } });
  }),

  start: catchAsync(async (req, res) => {
    const conversation = await dmService.start(req.user.id, req.body?.userId);
    res.json({ success: true, data: { conversation } });
  }),

  messages: catchAsync(async (req, res) => {
    const messages = await dmService.messages(req.user.id, req.params.id);
    res.json({ success: true, data: { messages } });
  }),

  send: catchAsync(async (req, res) => {
    const message = await dmService.send(req.user.id, req.params.id, req.body?.content);
    res.status(201).json({ success: true, data: { message } });
  }),

  markRead: catchAsync(async (req, res) => {
    const result = await dmService.markRead(req.user.id, req.params.id);
    res.json({ success: true, data: result });
  }),
};