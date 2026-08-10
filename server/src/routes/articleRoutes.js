import { Router } from 'express';
import { body } from 'express-validator';
import * as articleController from '../controllers/articleController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', articleController.list);
router.get('/admin', requireAuth, requireAdmin, articleController.listAdmin);
router.get('/:slug', articleController.getBySlug);

router.post(
  '/',
  requireAuth, requireAdmin,
  [body('title').notEmpty(), body('content').notEmpty()],
  validate,
  articleController.create
);

router.put('/:id', requireAuth, requireAdmin, articleController.update);
router.delete('/:id', requireAuth, requireAdmin, articleController.remove);

export default router;
