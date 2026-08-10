import { asyncHandler } from '../utils/asyncHandler.js';
import * as IslamicEventModel from '../models/islamicEventModel.js';

export const list = asyncHandler(async (req, res) => {
  const items = await IslamicEventModel.listIslamicEvents();
  res.json({ success: true, data: items });
});

export const create = asyncHandler(async (req, res) => {
  const item = await IslamicEventModel.createIslamicEvent(req.body);
  res.status(201).json({ success: true, data: item });
});

export const remove = asyncHandler(async (req, res) => {
  await IslamicEventModel.deleteIslamicEvent(req.params.id);
  res.json({ success: true, message: 'Event dihapus' });
});
