import { asyncHandler } from '../utils/asyncHandler.js';
import * as AnnouncementModel from '../models/announcementModel.js';

export const listActive = asyncHandler(async (req, res) => {
  const items = await AnnouncementModel.listActiveAnnouncements();
  res.json({ success: true, data: items });
});

export const listAdmin = asyncHandler(async (req, res) => {
  const items = await AnnouncementModel.listAnnouncementsAdmin();
  res.json({ success: true, data: items });
});

export const create = asyncHandler(async (req, res) => {
  const item = await AnnouncementModel.createAnnouncement(req.body, req.user.id);
  res.status(201).json({ success: true, data: item });
});

export const update = asyncHandler(async (req, res) => {
  const item = await AnnouncementModel.updateAnnouncement(req.params.id, req.body);
  res.json({ success: true, data: item });
});

export const remove = asyncHandler(async (req, res) => {
  await AnnouncementModel.deleteAnnouncement(req.params.id);
  res.json({ success: true, message: 'Pengumuman dihapus' });
});
