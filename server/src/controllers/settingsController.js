import { asyncHandler } from '../utils/asyncHandler.js';
import * as SettingsModel from '../models/settingsModel.js';

export const getSettings = asyncHandler(async (req, res) => {
  let settings = await SettingsModel.getSettingsByUserId(req.user.id);
  if (!settings) settings = await SettingsModel.createDefaultSettings(req.user.id);
  res.json({ success: true, data: settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await SettingsModel.updateSettings(req.user.id, req.body);
  res.json({ success: true, data: settings });
});
