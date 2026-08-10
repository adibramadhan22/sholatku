import { Router } from 'express';
import * as bookmarkController from '../controllers/bookmarkController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', bookmarkController.list);
router.post('/', bookmarkController.add);
router.delete('/:id', bookmarkController.remove);

export default router;
