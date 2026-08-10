import { verifyAccessToken } from '../utils/jwt.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findUserById } from '../models/userModel.js';

// Requires a valid access token; attaches req.user = { id, email, role }
export const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) throw new ApiError(401, 'Token akses tidak ditemukan');

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, 'Token akses tidak valid atau kedaluwarsa');
  }

  const user = await findUserById(payload.sub);
  if (!user || !user.is_active) throw new ApiError(401, 'Akun tidak ditemukan atau dinonaktifkan');

  req.user = { id: user.id, email: user.email, role: user.role, name: user.name };
  next();
});

// Optional auth: attaches req.user if a valid token is present, otherwise continues anonymously
export const optionalAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();

  try {
    const payload = verifyAccessToken(token);
    const user = await findUserById(payload.sub);
    if (user && user.is_active) {
      req.user = { id: user.id, email: user.email, role: user.role, name: user.name };
    }
  } catch {
    // ignore invalid token for optional auth
  }
  next();
});

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new ApiError(403, 'Akses ditolak: hanya untuk admin'));
  }
  next();
};
