import { asyncHandler } from '../utils/asyncHandler.js';
import * as BookmarkModel from '../models/bookmarkModel.js';

export const list = asyncHandler(async (req, res) => {
  const bookmarks = await BookmarkModel.listBookmarks(req.user.id);
  res.json({ success: true, data: bookmarks });
});

export const add = asyncHandler(async (req, res) => {
  const bookmark = await BookmarkModel.addBookmark(req.user.id, req.body);
  res.status(201).json({ success: true, data: bookmark });
});

export const remove = asyncHandler(async (req, res) => {
  await BookmarkModel.removeBookmark(req.user.id, req.params.id);
  res.json({ success: true, message: 'Bookmark dihapus' });
});
