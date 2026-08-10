import { query } from '../config/db.js';

export async function listPublishedArticles({ limit = 10, offset = 0, category, search } = {}) {
  const conditions = [`status = 'published'`];
  const params = [];
  if (category) { conditions.push('category = ?'); params.push(category); }
  if (search) { conditions.push('(title LIKE ? OR excerpt LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
  const where = conditions.join(' AND ');

  const rows = await query(
    `SELECT a.*, u.name as author_name FROM articles a LEFT JOIN users u ON u.id = a.author_id
     WHERE ${where} ORDER BY published_at DESC LIMIT ? OFFSET ?`,
    [...params, Number(limit), Number(offset)]
  );
  const [{ total }] = await query(`SELECT COUNT(*) as total FROM articles WHERE ${where}`, params);
  return { rows, total };
}

export async function listArticlesAdmin({ limit = 20, offset = 0 } = {}) {
  const rows = await query(
    `SELECT a.*, u.name as author_name FROM articles a LEFT JOIN users u ON u.id = a.author_id
     ORDER BY a.created_at DESC LIMIT ? OFFSET ?`,
    [Number(limit), Number(offset)]
  );
  const [{ total }] = await query(`SELECT COUNT(*) as total FROM articles`);
  return { rows, total };
}

export async function getArticleBySlug(slug) {
  const rows = await query(`SELECT a.*, u.name as author_name FROM articles a LEFT JOIN users u ON u.id = a.author_id WHERE a.slug = ?`, [slug]);
  return rows[0] || null;
}

export async function getArticleById(id) {
  const rows = await query(`SELECT * FROM articles WHERE id = ?`, [id]);
  return rows[0] || null;
}

export async function incrementArticleViews(id) {
  await query(`UPDATE articles SET views = views + 1 WHERE id = ?`, [id]);
}

export async function createArticle(data, authorId) {
  const { title, slug, excerpt, content, cover_image, category = 'umum', tags, status = 'draft' } = data;
  const publishedAt = status === 'published' ? new Date() : null;
  const rows = await query(
    `INSERT INTO articles (author_id, title, slug, excerpt, content, cover_image, category, tags, status, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
    [authorId, title, slug, excerpt || null, content, cover_image || null, category, tags || null, status, publishedAt]
  );
  return getArticleById(rows[0].id);
}

export async function updateArticle(id, data) {
  const fields = ['title', 'slug', 'excerpt', 'content', 'cover_image', 'category', 'tags', 'status'];
  const keys = fields.filter((f) => data[f] !== undefined);
  if (keys.length === 0) return getArticleById(id);

  const setParts = keys.map((k) => `${k} = ?`);
  const values = keys.map((k) => data[k]);

  if (data.status === 'published') {
    setParts.push('published_at = COALESCE(published_at, NOW())');
  }

  await query(`UPDATE articles SET ${setParts.join(', ')} WHERE id = ?`, [...values, id]);
  return getArticleById(id);
}

export async function deleteArticle(id) {
  await query(`DELETE FROM articles WHERE id = ?`, [id]);
}
