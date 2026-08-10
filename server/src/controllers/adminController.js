import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import * as UserModel from '../models/userModel.js';
import { query } from '../config/db.js';

export const listUsers = asyncHandler(async (req, res) => {
  const { limit, offset, search } = req.query;
  const result = await UserModel.listUsers({ limit, offset, search });
  res.json({ success: true, data: result.rows, total: result.total });
});

export const setUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) throw new ApiError(400, 'Role tidak valid');
  if (Number(req.params.id) === req.user.id) throw new ApiError(400, 'Tidak dapat mengubah role akun sendiri');
  await UserModel.setUserRole(req.params.id, role);
  res.json({ success: true, message: 'Role pengguna diperbarui' });
});

export const setUserActive = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  if (Number(req.params.id) === req.user.id) throw new ApiError(400, 'Tidak dapat menonaktifkan akun sendiri');
  await UserModel.setUserActive(req.params.id, isActive);
  res.json({ success: true, message: 'Status pengguna diperbarui' });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (Number(req.params.id) === req.user.id) throw new ApiError(400, 'Tidak dapat menghapus akun sendiri');
  await UserModel.deleteUser(req.params.id);
  res.json({ success: true, message: 'Pengguna dihapus' });
});

export const dashboardStats = asyncHandler(async (req, res) => {
  // Aliases are double-quoted so PostgreSQL preserves camelCase instead of folding to lowercase.
  const [{ totalUsers }] = await query(`SELECT COUNT(*) as "totalUsers" FROM users`);
  const [{ totalArticles }] = await query(`SELECT COUNT(*) as "totalArticles" FROM articles`);
  const [{ publishedArticles }] = await query(`SELECT COUNT(*) as "publishedArticles" FROM articles WHERE status='published'`);
  const [{ totalDuas }] = await query(`SELECT COUNT(*) as "totalDuas" FROM duas`);
  const [{ totalDzikir }] = await query(`SELECT COUNT(*) as "totalDzikir" FROM dzikir`);
  const [{ newUsersThisWeek }] = await query(
    `SELECT COUNT(*) as "newUsersThisWeek" FROM users WHERE created_at >= NOW() - INTERVAL '7 days'`
  );

  res.json({
    success: true,
    data: { totalUsers, totalArticles, publishedArticles, totalDuas, totalDzikir, newUsersThisWeek }
  });
});
