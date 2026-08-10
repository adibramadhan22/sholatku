import { query } from '../config/db.js';

export async function listNotificationsForUser(userId, { limit = 20, offset = 0 } = {}) {
  return query(
    `SELECT * FROM notifications WHERE user_id = ? OR user_id IS NULL
     ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [userId, Number(limit), Number(offset)]
  );
}

export async function countUnread(userId) {
  const [{ total }] = await query(
    `SELECT COUNT(*) as total FROM notifications WHERE (user_id = ? OR user_id IS NULL) AND is_read = 0`,
    [userId]
  );
  return total;
}

export async function markAsRead(id, userId) {
  await query(`UPDATE notifications SET is_read = 1 WHERE id = ? AND (user_id = ? OR user_id IS NULL)`, [id, userId]);
}

export async function markAllAsRead(userId) {
  await query(`UPDATE notifications SET is_read = 1 WHERE user_id = ? OR user_id IS NULL`, [userId]);
}

// Admin: broadcast (userId = null) or targeted notification
export async function createNotification({ userId = null, senderId, title, body, type = 'admin' }) {
  const inserted = await query(
    `INSERT INTO notifications (user_id, sender_id, title, body, type) VALUES (?, ?, ?, ?, ?) RETURNING id`,
    [userId, senderId, title, body, type]
  );
  const rows = await query(`SELECT * FROM notifications WHERE id = ?`, [inserted[0].id]);
  return rows[0];
}

export async function listNotificationsAdmin({ limit = 20, offset = 0 } = {}) {
  const rows = await query(`SELECT * FROM notifications ORDER BY created_at DESC LIMIT ? OFFSET ?`, [Number(limit), Number(offset)]);
  const [{ total }] = await query(`SELECT COUNT(*) as total FROM notifications`);
  return { rows, total };
}
