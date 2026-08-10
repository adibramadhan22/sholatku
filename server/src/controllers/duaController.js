import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import * as DuaModel from '../models/duaModel.js';

export const list = asyncHandler(async (req, res) => {
  const duas = await DuaModel.listDuas({ category: req.query.category });
  res.json({ success: true, data: duas });
});

export const listAdmin = asyncHandler(async (req, res) => {
  const { limit, offset } = req.query;
  const result = await DuaModel.listDuasAdmin({ limit, offset });
  res.json({ success: true, data: result.rows, total: result.total });
});

export const create = asyncHandler(async (req, res) => {
  const dua = await DuaModel.createDua(req.body, req.user.id);
  res.status(201).json({ success: true, data: dua });
});

export const update = asyncHandler(async (req, res) => {
  const existing = await DuaModel.getDuaById(req.params.id);
  if (!existing) throw new ApiError(404, 'Doa tidak ditemukan');
  const dua = await DuaModel.updateDua(req.params.id, req.body);
  res.json({ success: true, data: dua });
});

export const remove = asyncHandler(async (req, res) => {
  const existing = await DuaModel.getDuaById(req.params.id);
  if (!existing) throw new ApiError(404, 'Doa tidak ditemukan');
  await DuaModel.deleteDua(req.params.id);
  res.json({ success: true, message: 'Doa dihapus' });
});
