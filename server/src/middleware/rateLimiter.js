import 'dotenv/config';
import rateLimit from 'express-rate-limit';

// express-rate-limit v7 throws a hard error on every request if it detects a proxy
// configuration it considers ambiguous (e.g. behind Vercel's edge network, where the
// X-Forwarded-For hop count isn't fixed). We already set `app.set('trust proxy', 1)`
// deliberately in app.js, so this strict self-check is disabled here.
const validate = { trustProxy: false, xForwardedForHeader: false };

// General API limiter
export const apiLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 200,
  standardHeaders: true,
  legacyHeaders: false,
  validate,
  message: { success: false, message: 'Terlalu banyak permintaan, silakan coba lagi nanti.' }
});

// Stricter limiter for auth endpoints (login/register) to slow brute force
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  validate,
  message: { success: false, message: 'Terlalu banyak percobaan login/registrasi. Coba lagi dalam 15 menit.' }
});
