import { catalogService } from './catalog.service.js';
import { catchAsync } from '../../utils/catchAsync.js';

export const catalogController = {
  home: catchAsync(async (req, res) => {
    const data = await catalogService.home();
    res.json({ success: true, data });
  }),

  trending: catchAsync(async (req, res) => {
    const data = await catalogService.trending({ type: req.query.type, page: req.query.page });
    res.json({ success: true, data });
  }),

  popular: catchAsync(async (req, res) => {
    const data = await catalogService.popular({ type: req.query.type, page: req.query.page });
    res.json({ success: true, data });
  }),

  genres: catchAsync(async (req, res) => {
    const genres = await catalogService.genres();
    res.json({ success: true, data: { genres } });
  }),

  suggest: catchAsync(async (req, res) => {
    const suggestions = await catalogService.suggest(req.query.q);
    res.json({ success: true, data: { suggestions } });
  }),

  search: catchAsync(async (req, res) => {
    const data = await catalogService.search({
      q: req.query.q,
      type: req.query.type,
      page: req.query.page,
      year: req.query.year,
      language: req.query.language,
      minRating: req.query.minRating,
      genre: req.query.genre,
    });
    res.json({ success: true, data });
  }),

  details: catchAsync(async (req, res) => {
    const data = await catalogService.details(req.params.type, req.params.id, req.query.region);
    res.json({ success: true, data });
  }),

  season: catchAsync(async (req, res) => {
    const data = await catalogService.season(req.params.id, req.params.season);
    res.json({ success: true, data });
  }),
};