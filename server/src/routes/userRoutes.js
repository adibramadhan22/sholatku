import { Router } from 'express';
import { body } from 'express-validator';
import * as userController from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

router.put('/profile', [body('name').optional().trim().isLength({ min: 2, max: 100 })], validate, userController.updateProfile);

router.put(
  '/password',
  [
    body('currentPassword').notEmpty(),
    body('newPassword').isLength({ min: 8 }).matches(/\d/).withMessage('Kata sandi baru minimal 8 karakter dan mengandung angka')
  ],
  validate,
  userController.changePassword
);

export default router;
