import { query } from '../config/db.js';

export async function listIslamicEvents() {
  return query(`SELECT * FROM islamic_events ORDER BY hijri_month ASC, hijri_day ASC`);
}

export async function createIslamicEvent(data) {
  const { name, hijri_day, hijri_month, type, description } = data;
  const inserted = await query(
    `INSERT INTO islamic_events (name, hijri_day, hijri_month, type, description) VALUES (?, ?, ?, ?, ?) RETURNING id`,
    [name, hijri_day, hijri_month, type, description || null]
  );
  const rows = await query(`SELECT * FROM islamic_events WHERE id = ?`, [inserted[0].id]);
  return rows[0];
}

export async function deleteIslamicEvent(id) {
  await query(`DELETE FROM islamic_events WHERE id = ?`, [id]);
}
