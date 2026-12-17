import { Router } from 'express';
import { catalogController } from './catalog.controller.js';
import { authMiddleware } from '../../middleware/authMiddleware.js';

const router = Router();
router.use(authMiddleware);

router.get('/home', catalogController.home);
router.get('/trending', catalogController.trending);
router.get('/popular', catalogController.popular);
router.get('/genres', catalogController.genres);
router.get('/suggest', catalogController.suggest);
router.get('/search', catalogController.search);
router.get('/tv/:id/season/:season', catalogController.season);
router.get('/details/:type/:id', catalogController.details);

export default router;