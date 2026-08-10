import { Router } from 'express';
import * as prayerController from '../controllers/prayerController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/today', prayerController.getToday);
router.get('/by-address', prayerController.getByAddress);
router.get('/calendar', prayerController.getMonthlyCalendar);
router.get('/qibla', prayerController.getQibla);
router.post('/log', requireAuth, prayerController.logPrayerStatus);
router.get('/log', requireAuth, prayerController.getPrayerLogs);

export default router;
