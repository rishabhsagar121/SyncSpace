import { Router } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware.js';
import { trendingSongs, MusicApiError } from '../music/youtube.service.js';
import { trendingMovies } from './tmdb.service.js';

const router = Router();
router.use(authMiddleware);

const run = (fn) => async (req, res, next) => {
  try {
    res.json({ success: true, data: await fn(req) });
  } catch (err) {
    if (err instanceof MusicApiError) {
      return res.status(err.status).json({ success: false, message: err.message });
    }
    next(err);
  }
};

router.get('/songs', run((req) => trendingSongs(String(req.query.region || 'IN'))));
router.get('/movies', run(() => trendingMovies()));

export default router;