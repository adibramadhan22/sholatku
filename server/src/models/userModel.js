import { query } from '../config/db.js';

export async function createUser({ name, email, password = null, googleId = null, avatarUrl = null }) {
  const rows = await query(
    `INSERT INTO users (name, email, password, google_id, avatar_url) VALUES (?, ?, ?, ?, ?) RETURNING id`,
    [name, email, password, googleId, avatarUrl]
  );
  return findUserById(rows[0].id);
}

export async function findUserByEmail(email) {
  const rows = await query(`SELECT * FROM users WHERE email = ? LIMIT 1`, [email]);
  return rows[0] || null;
}

export async function findUserByGoogleId(googleId) {
  const rows = await query(`SELECT * FROM users WHERE google_id = ? LIMIT 1`, [googleId]);
  return rows[0] || null;
}

export async function findUserById(id) {
  const rows = await query(`SELECT * FROM users WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

export async function updateLastLogin(id) {
  await query(`UPDATE users SET last_login_at = NOW() WHERE id = ?`, [id]);
}

export async function updateUserProfile(id, { name, avatarUrl }) {
  await query(`UPDATE users SET name = COALESCE(?, name), avatar_url = COALESCE(?, avatar_url) WHERE id = ?`, [
    name ?? null,
    avatarUrl ?? null,
    id
  ]);
  return findUserById(id);
}

export async function updateUserPassword(id, passwordHash) {
  await query(`UPDATE users SET password = ? WHERE id = ?`, [passwordHash, id]);
}

export async function listUsers({ limit = 20, offset = 0, search = '' } = {}) {
  const like = `%${search}%`;
  const rows = await query(
    `SELECT id, name, email, role, is_active, avatar_url, created_at, last_login_at
     FROM users WHERE name LIKE ? OR email LIKE ?
     ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [like, like, Number(limit), Number(offset)]
  );
  const [{ total }] = await query(`SELECT COUNT(*) as total FROM users WHERE name LIKE ? OR email LIKE ?`, [like, like]);
  return { rows, total };
}

export async function setUserActive(id, isActive) {
  await query(`UPDATE users SET is_active = ? WHERE id = ?`, [isActive ? 1 : 0, id]);
}

export async function setUserRole(id, role) {
  await query(`UPDATE users SET role = ? WHERE id = ?`, [role, id]);
}

export async function deleteUser(id) {
  await query(`DELETE FROM users WHERE id = ?`, [id]);
}

export async function countUsers() {
  const [{ total }] = await query(`SELECT COUNT(*) as total FROM users`);
  return total;
}
