import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import * as DzikirModel from '../models/dzikirModel.js';

export const list = asyncHandler(async (req, res) => {
  const items = await DzikirModel.listDzikir({ category: req.query.category });
  res.json({ success: true, data: items });
});

export const create = asyncHandler(async (req, res) => {
  const item = await DzikirModel.createDzikir(req.body);
  res.status(201).json({ success: true, data: item });
});

export const update = asyncHandler(async (req, res) => {
  const existing = await DzikirModel.getDzikirById(req.params.id);
  if (!existing) throw new ApiError(404, 'Dzikir tidak ditemukan');
  const item = await DzikirModel.updateDzikir(req.params.id, req.body);
  res.json({ success: true, data: item });
});

export const remove = asyncHandler(async (req, res) => {
  const existing = await DzikirModel.getDzikirById(req.params.id);
  if (!existing) throw new ApiError(404, 'Dzikir tidak ditemukan');
  await DzikirModel.deleteDzikir(req.params.id);
  res.json({ success: true, message: 'Dzikir dihapus' });
});
