import { query } from '../config/db.js';

export async function listDzikir({ category } = {}) {
  if (category) {
    return query(`SELECT * FROM dzikir WHERE is_active = 1 AND category = ? ORDER BY order_index ASC, id ASC`, [category]);
  }
  return query(`SELECT * FROM dzikir WHERE is_active = 1 ORDER BY category ASC, order_index ASC, id ASC`);
}

export async function getDzikirById(id) {
  const rows = await query(`SELECT * FROM dzikir WHERE id = ?`, [id]);
  return rows[0] || null;
}

export async function createDzikir(data) {
  const { category, arabic, latin, translation_id, repeat_count = 1, order_index = 0 } = data;
  const rows = await query(
    `INSERT INTO dzikir (category, arabic, latin, translation_id, repeat_count, order_index) VALUES (?, ?, ?, ?, ?, ?) RETURNING id`,
    [category, arabic, latin, translation_id, repeat_count, order_index]
  );
  return getDzikirById(rows[0].id);
}

export async function updateDzikir(id, data) {
  const fields = ['category', 'arabic', 'latin', 'translation_id', 'repeat_count', 'order_index', 'is_active'];
  const keys = fields.filter((f) => data[f] !== undefined);
  if (keys.length === 0) return getDzikirById(id);
  const setClause = keys.map((k) => `${k} = ?`).join(', ');
  await query(`UPDATE dzikir SET ${setClause} WHERE id = ?`, [...keys.map((k) => data[k]), id]);
  return getDzikirById(id);
}

export async function deleteDzikir(id) {
  await query(`DELETE FROM dzikir WHERE id = ?`, [id]);
}
