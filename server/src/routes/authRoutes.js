import { Router } from 'express';
import { body } from 'express-validator';
import * as authController from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Nama minimal 2 karakter'),
    body('email').trim().isEmail().withMessage('Email tidak valid').normalizeEmail(),
    body('password')
      .isLength({ min: 8 }).withMessage('Kata sandi minimal 8 karakter')
      .matches(/\d/).withMessage('Kata sandi harus mengandung angka')
  ],
  validate,
  authController.register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('Email tidak valid').normalizeEmail(),
    body('password').notEmpty().withMessage('Kata sandi wajib diisi')
  ],
  validate,
  authController.login
);

router.post('/google', authLimiter, authController.googleLogin);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', requireAuth, authController.me);

export default router;
