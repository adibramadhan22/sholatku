import bcrypt from 'bcrypt';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import * as UserModel from '../models/userModel.js';
import { revokeAllUserTokens } from '../models/refreshTokenModel.js';

function sanitizeUser(user) {
  const { password, google_id, ...rest } = user;
  return rest;
}

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatarUrl } = req.body;
  const user = await UserModel.updateUserProfile(req.user.id, { name, avatarUrl });
  res.json({ success: true, data: sanitizeUser(user) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await UserModel.findUserById(req.user.id);
  if (!user.password) throw new ApiError(400, 'Akun ini login menggunakan Google, tidak memiliki kata sandi');

  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) throw new ApiError(401, 'Kata sandi saat ini salah');

  const hash = await bcrypt.hash(newPassword, 12);
  await UserModel.updateUserPassword(req.user.id, hash);
  await revokeAllUserTokens(req.user.id);
  res.json({ success: true, message: 'Kata sandi berhasil diubah. Silakan login kembali.' });
});
