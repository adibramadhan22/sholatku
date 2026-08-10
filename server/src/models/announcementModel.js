import { query } from '../config/db.js';

export async function listActiveAnnouncements() {
  return query(
    `SELECT * FROM announcements WHERE is_active = 1
     AND (starts_at IS NULL OR starts_at <= NOW())
     AND (ends_at IS NULL OR ends_at >= NOW())
     ORDER BY created_at DESC`
  );
}

export async function listAnnouncementsAdmin() {
  return query(`SELECT * FROM announcements ORDER BY created_at DESC`);
}

export async function createAnnouncement(data, adminId) {
  const { title, message, starts_at, ends_at } = data;
  const inserted = await query(
    `INSERT INTO announcements (admin_id, title, message, starts_at, ends_at) VALUES (?, ?, ?, ?, ?) RETURNING id`,
    [adminId, title, message, starts_at || null, ends_at || null]
  );
  const rows = await query(`SELECT * FROM announcements WHERE id = ?`, [inserted[0].id]);
  return rows[0];
}

export async function updateAnnouncement(id, data) {
  const fields = ['title', 'message', 'is_active', 'starts_at', 'ends_at'];
  const keys = fields.filter((f) => data[f] !== undefined);
  if (keys.length === 0) return null;
  await query(`UPDATE announcements SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, [...keys.map((k) => data[k]), id]);
  const rows = await query(`SELECT * FROM announcements WHERE id = ?`, [id]);
  return rows[0];
}

export async function deleteAnnouncement(id) {
  await query(`DELETE FROM announcements WHERE id = ?`, [id]);
}
