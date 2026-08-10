import { Router } from 'express';
import { body } from 'express-validator';
import * as duaController from '../controllers/duaController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', duaController.list);
router.get('/admin', requireAuth, requireAdmin, duaController.listAdmin);

router.post(
  '/',
  requireAuth, requireAdmin,
  [
    body('category').notEmpty(),
    body('title').notEmpty(),
    body('arabic').notEmpty(),
    body('latin').notEmpty(),
    body('translation_id').notEmpty()
  ],
  validate,
  duaController.create
);

router.put('/:id', requireAuth, requireAdmin, duaController.update);
router.delete('/:id', requireAuth, requireAdmin, duaController.remove);

export default router;
