import { Router } from 'express';
import * as announcementController from '../controllers/announcementController.js';

const router = Router();
router.get('/', announcementController.listActive);

export default router;
