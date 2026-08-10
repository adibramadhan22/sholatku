import { Router } from 'express';
import { body } from 'express-validator';
import * as adminController from '../controllers/adminController.js';
import * as announcementController from '../controllers/announcementController.js';
import * as islamicEventController from '../controllers/islamicEventController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/stats', adminController.dashboardStats);

router.get('/users', adminController.listUsers);
router.patch('/users/:id/role', adminController.setUserRole);
router.patch('/users/:id/active', adminController.setUserActive);
router.delete('/users/:id', adminController.deleteUser);

router.get('/announcements', announcementController.listAdmin);
router.post('/announcements', [body('title').notEmpty(), body('message').notEmpty()], validate, announcementController.create);
router.put('/announcements/:id', announcementController.update);
router.delete('/announcements/:id', announcementController.remove);

router.post('/islamic-events', islamicEventController.create);
router.delete('/islamic-events/:id', islamicEventController.remove);

export default router;
