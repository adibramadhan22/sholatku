import { query } from '../config/db.js';

export async function listDuas({ category } = {}) {
  if (category) {
    return query(
      `SELECT * FROM duas WHERE is_active = 1 AND category = ? ORDER BY order_index ASC, id ASC`,
      [category]
    );
  }
  return query(`SELECT * FROM duas WHERE is_active = 1 ORDER BY category ASC, order_index ASC, id ASC`);
}

export async function listDuasAdmin({ limit = 20, offset = 0 } = {}) {
  const rows = await query(`SELECT * FROM duas ORDER BY created_at DESC LIMIT ? OFFSET ?`, [Number(limit), Number(offset)]);
  const [{ total }] = await query(`SELECT COUNT(*) as total FROM duas`);
  return { rows, total };
}

export async function getDuaById(id) {
  const rows = await query(`SELECT * FROM duas WHERE id = ?`, [id]);
  return rows[0] || null;
}

export async function createDua(data, createdBy) {
  const { category, title, arabic, latin, translation_id, source, order_index = 0 } = data;
  const rows = await query(
    `INSERT INTO duas (category, title, arabic, latin, translation_id, source, order_index, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
    [category, title, arabic, latin, translation_id, source || null, order_index, createdBy]
  );
  return getDuaById(rows[0].id);
}

export async function updateDua(id, data) {
  const fields = ['category', 'title', 'arabic', 'latin', 'translation_id', 'source', 'order_index', 'is_active'];
  const keys = fields.filter((f) => data[f] !== undefined);
  if (keys.length === 0) return getDuaById(id);
  const setClause = keys.map((k) => `${k} = ?`).join(', ');
  await query(`UPDATE duas SET ${setClause} WHERE id = ?`, [...keys.map((k) => data[k]), id]);
  return getDuaById(id);
}

export async function deleteDua(id) {
  await query(`DELETE FROM duas WHERE id = ?`, [id]);
}
