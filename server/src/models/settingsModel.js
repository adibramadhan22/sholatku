import { query } from '../config/db.js';

export async function getSettingsByUserId(userId) {
  const rows = await query(`SELECT * FROM settings WHERE user_id = ? LIMIT 1`, [userId]);
  return rows[0] || null;
}

export async function createDefaultSettings(userId) {
  await query(`INSERT INTO settings (user_id) VALUES (?)`, [userId]);
  return getSettingsByUserId(userId);
}

const ALLOWED_FIELDS = [
  'theme', 'language', 'time_format', 'calculation_method', 'asr_madhab',
  'default_province', 'default_city', 'default_district',
  'default_latitude', 'default_longitude',
  'notification_enabled', 'reminder_minutes', 'adzan_sound', 'adzan_volume'
];

export async function updateSettings(userId, updates) {
  const keys = Object.keys(updates).filter((k) => ALLOWED_FIELDS.includes(k));
  if (keys.length === 0) return getSettingsByUserId(userId);

  const setClause = keys.map((k) => `${k} = ?`).join(', ');
  const values = keys.map((k) => updates[k]);
  await query(`UPDATE settings SET ${setClause} WHERE user_id = ?`, [...values, userId]);
  return getSettingsByUserId(userId);
}
