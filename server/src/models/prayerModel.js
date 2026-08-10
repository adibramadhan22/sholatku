import { query } from '../config/db.js';

export async function getCachedPrayer({ latitude, longitude, method, date }) {
  const rows = await query(
    `SELECT * FROM prayers WHERE latitude = ? AND longitude = ? AND method = ? AND date = ? LIMIT 1`,
    [latitude, longitude, method, date]
  );
  return rows[0] || null;
}

export async function cachePrayer({ latitude, longitude, method, date, timings, hijriDate }) {
  await query(
    `INSERT INTO prayers (latitude, longitude, method, date, fajr, sunrise, dhuhr, asr, maghrib, isha, hijri_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (latitude, longitude, method, date) DO UPDATE SET
       fajr = EXCLUDED.fajr, sunrise = EXCLUDED.sunrise, dhuhr = EXCLUDED.dhuhr,
       asr = EXCLUDED.asr, maghrib = EXCLUDED.maghrib, isha = EXCLUDED.isha, hijri_date = EXCLUDED.hijri_date`,
    [latitude, longitude, method, date, timings.fajr, timings.sunrise, timings.dhuhr, timings.asr, timings.maghrib, timings.isha, hijriDate]
  );
  return getCachedPrayer({ latitude, longitude, method, date });
}

export async function logPrayer(userId, { prayer_name, prayer_date, status = 'ontime' }) {
  await query(
    `INSERT INTO prayer_logs (user_id, prayer_name, prayer_date, status)
     VALUES (?, ?, ?, ?)
     ON CONFLICT (user_id, prayer_name, prayer_date) DO UPDATE SET status = EXCLUDED.status`,
    [userId, prayer_name, prayer_date, status]
  );
  const rows = await query(`SELECT * FROM prayer_logs WHERE user_id = ? AND prayer_name = ? AND prayer_date = ?`, [
    userId, prayer_name, prayer_date
  ]);
  return rows[0];
}

export async function getPrayerLogsForRange(userId, startDate, endDate) {
  return query(
    `SELECT * FROM prayer_logs WHERE user_id = ? AND prayer_date BETWEEN ? AND ? ORDER BY prayer_date ASC`,
    [userId, startDate, endDate]
  );
}
