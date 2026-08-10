import { asyncHandler } from '../utils/asyncHandler.js';
import * as NotificationModel from '../models/notificationModel.js';

export const list = asyncHandler(async (req, res) => {
  const { limit, offset } = req.query;
  const items = await NotificationModel.listNotificationsForUser(req.user.id, { limit, offset });
  const unread = await NotificationModel.countUnread(req.user.id);
  res.json({ success: true, data: items, unread });
});

export const markRead = asyncHandler(async (req, res) => {
  await NotificationModel.markAsRead(req.params.id, req.user.id);
  res.json({ success: true, message: 'Notifikasi ditandai dibaca' });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await NotificationModel.markAllAsRead(req.user.id);
  res.json({ success: true, message: 'Semua notifikasi ditandai dibaca' });
});

// Admin: send/broadcast notification
export const send = asyncHandler(async (req, res) => {
  const { userId, title, body, type } = req.body;
  const notif = await NotificationModel.createNotification({ userId: userId || null, senderId: req.user.id, title, body, type });
  res.status(201).json({ success: true, data: notif });
});

export const listAdmin = asyncHandler(async (req, res) => {
  const { limit, offset } = req.query;
  const result = await NotificationModel.listNotificationsAdmin({ limit, offset });
  res.json({ success: true, data: result.rows, total: result.total });
});
