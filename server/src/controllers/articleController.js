import slugify from 'slugify';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import * as ArticleModel from '../models/articleModel.js';

export const list = asyncHandler(async (req, res) => {
  const { limit, offset, category, search } = req.query;
  const result = await ArticleModel.listPublishedArticles({ limit, offset, category, search });
  res.json({ success: true, data: result.rows, total: result.total });
});

export const listAdmin = asyncHandler(async (req, res) => {
  const { limit, offset } = req.query;
  const result = await ArticleModel.listArticlesAdmin({ limit, offset });
  res.json({ success: true, data: result.rows, total: result.total });
});

export const getBySlug = asyncHandler(async (req, res) => {
  const article = await ArticleModel.getArticleBySlug(req.params.slug);
  if (!article || article.status !== 'published') throw new ApiError(404, 'Artikel tidak ditemukan');
  await ArticleModel.incrementArticleViews(article.id);
  res.json({ success: true, data: article });
});

export const create = asyncHandler(async (req, res) => {
  const slug = req.body.slug ? slugify(req.body.slug, { lower: true, strict: true }) : slugify(req.body.title, { lower: true, strict: true });
  const article = await ArticleModel.createArticle({ ...req.body, slug }, req.user.id);
  res.status(201).json({ success: true, data: article });
});

export const update = asyncHandler(async (req, res) => {
  const existing = await ArticleModel.getArticleById(req.params.id);
  if (!existing) throw new ApiError(404, 'Artikel tidak ditemukan');
  const payload = { ...req.body };
  if (payload.slug) payload.slug = slugify(payload.slug, { lower: true, strict: true });
  const article = await ArticleModel.updateArticle(req.params.id, payload);
  res.json({ success: true, data: article });
});

export const remove = asyncHandler(async (req, res) => {
  const existing = await ArticleModel.getArticleById(req.params.id);
  if (!existing) throw new ApiError(404, 'Artikel tidak ditemukan');
  await ArticleModel.deleteArticle(req.params.id);
  res.json({ success: true, message: 'Artikel dihapus' });
});
