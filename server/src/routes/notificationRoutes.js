import { Router } from 'express';
import { body } from 'express-validator';
import * as notificationController from '../controllers/notificationController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

router.get('/', notificationController.list);
router.patch('/:id/read', notificationController.markRead);
router.patch('/read-all', notificationController.markAllRead);

router.get('/admin/all', requireAdmin, notificationController.listAdmin);
router.post(
  '/admin/send',
  requireAdmin,
  [body('title').notEmpty(), body('body').notEmpty()],
  validate,
  notificationController.send
);

export default router;
