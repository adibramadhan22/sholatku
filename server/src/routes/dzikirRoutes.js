import { Router } from 'express';
import * as dzikirController from '../controllers/dzikirController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', dzikirController.list);
router.post('/', requireAuth, requireAdmin, dzikirController.create);
router.put('/:id', requireAuth, requireAdmin, dzikirController.update);
router.delete('/:id', requireAuth, requireAdmin, dzikirController.remove);

export default router;
