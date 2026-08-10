import { query } from '../config/db.js';

export async function listBookmarks(userId) {
  return query(`SELECT * FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC`, [userId]);
}

export async function addBookmark(userId, { surah_number, surah_name, ayat_number, note }) {
  await query(
    `INSERT INTO bookmarks (user_id, surah_number, surah_name, ayat_number, note)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (user_id, surah_number, ayat_number) DO UPDATE SET note = EXCLUDED.note`,
    [userId, surah_number, surah_name, ayat_number, note || null]
  );
  const rows = await query(
    `SELECT * FROM bookmarks WHERE user_id = ? AND surah_number = ? AND ayat_number = ?`,
    [userId, surah_number, ayat_number]
  );
  return rows[0];
}

export async function removeBookmark(userId, bookmarkId) {
  await query(`DELETE FROM bookmarks WHERE id = ? AND user_id = ?`, [bookmarkId, userId]);
}
