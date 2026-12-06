import { Router } from 'express';
import { calendarController } from './calendar.controller.js';
import { authMiddleware } from '../../middleware/authMiddleware.js';

const router = Router();
router.use(authMiddleware);

router.get('/events', calendarController.list);
router.post('/events', calendarController.create);
router.delete('/events/:id', calendarController.remove);
router.patch('/events/:id/respond', calendarController.respond);
router.get('/invites', calendarController.invites);

export default router;