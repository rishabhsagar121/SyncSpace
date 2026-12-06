import { Router } from 'express';
import { dmController } from './dm.controller.js';
import { authMiddleware } from '../../middleware/authMiddleware.js';

const router = Router();
router.use(authMiddleware);

router.get('/conversations', dmController.list);
router.post('/conversations', dmController.start);
router.get('/conversations/:id/messages', dmController.messages);
router.post('/conversations/:id/messages', dmController.send);
router.post('/conversations/:id/read', dmController.markRead);

export default router;