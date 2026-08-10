import { Router } from 'express';
import * as islamicEventController from '../controllers/islamicEventController.js';

const router = Router();
router.get('/', islamicEventController.list);

export default router;
