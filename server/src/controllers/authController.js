import 'dotenv/config';
import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import {
  createUser, findUserByEmail, findUserByGoogleId, findUserById, updateLastLogin
} from '../models/userModel.js';
import { createDefaultSettings, getSettingsByUserId } from '../models/settingsModel.js';
import { storeRefreshToken, isRefreshTokenValid, revokeRefreshToken } from '../models/refreshTokenModel.js';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const REFRESH_COOKIE = 'sholatku_refresh';
const REFRESH_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function sanitizeUser(user) {
  const { password, google_id, ...rest } = user;
  return rest;
}

async function issueTokens(res, user) {
  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id });
  const expiresAt = new Date(Date.now() + REFRESH_MAX_AGE_MS);
  await storeRefreshToken(user.id, refreshToken, expiresAt);

  // In production the frontend and API are served from different subdomains (different
  // registrable sites), so the refresh cookie needs SameSite=None (+ Secure) to be sent on
  // cross-site fetch calls. In local dev, frontend/backend share "localhost" as the same site,
  // so Lax works and avoids requiring HTTPS.
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: REFRESH_MAX_AGE_MS,
    path: '/api/auth'
  });

  return accessToken;
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await findUserByEmail(email);
  if (existing) throw new ApiError(409, 'Email sudah terdaftar');

  const hash = await bcrypt.hash(password, 12);
  const user = await createUser({ name, email, password: hash });
  await createDefaultSettings(user.id);
  await updateLastLogin(user.id);

  const accessToken = await issueTokens(res, user);
  res.status(201).json({ success: true, message: 'Registrasi berhasil', data: { user: sanitizeUser(user), accessToken } });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await findUserByEmail(email);
  if (!user || !user.password) throw new ApiError(401, 'Email atau kata sandi salah');
  if (!user.is_active) throw new ApiError(403, 'Akun Anda telah dinonaktifkan');

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new ApiError(401, 'Email atau kata sandi salah');

  await updateLastLogin(user.id);
  const accessToken = await issueTokens(res, user);
  res.json({ success: true, message: 'Login berhasil', data: { user: sanitizeUser(user), accessToken } });
});

export const googleLogin = asyncHandler(async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) throw new ApiError(400, 'idToken diperlukan');

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken, audience: process.env.GOOGLE_CLIENT_ID });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, 'Token Google tidak valid');
  }

  const { sub: googleId, email, name, picture } = payload;
  let user = await findUserByGoogleId(googleId);

  if (!user) {
    user = await findUserByEmail(email);
    if (user) {
      throw new ApiError(409, 'Email ini sudah terdaftar menggunakan kata sandi. Silakan login manual.');
    }
    user = await createUser({ name, email, googleId, avatarUrl: picture });
    await createDefaultSettings(user.id);
  }

  if (!user.is_active) throw new ApiError(403, 'Akun Anda telah dinonaktifkan');

  await updateLastLogin(user.id);
  const accessToken = await issueTokens(res, user);
  res.json({ success: true, message: 'Login Google berhasil', data: { user: sanitizeUser(user), accessToken } });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw new ApiError(401, 'Refresh token tidak ditemukan');

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw new ApiError(401, 'Refresh token tidak valid atau kedaluwarsa');
  }

  const valid = await isRefreshTokenValid(payload.sub, token);
  if (!valid) throw new ApiError(401, 'Refresh token telah dicabut');

  const user = await findUserById(payload.sub);
  if (!user || !user.is_active) throw new ApiError(401, 'Akun tidak ditemukan atau dinonaktifkan');

  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  res.json({ success: true, data: { accessToken, user: sanitizeUser(user) } });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) await revokeRefreshToken(token);
  res.clearCookie(REFRESH_COOKIE, { path: '/api/auth' });
  res.json({ success: true, message: 'Logout berhasil' });
});

export const me = asyncHandler(async (req, res) => {
  const user = await findUserById(req.user.id);
  const settings = await getSettingsByUserId(req.user.id);
  res.json({ success: true, data: { user: sanitizeUser(user), settings } });
});
