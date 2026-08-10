import axios from 'axios';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { getCachedPrayer, cachePrayer, logPrayer, getPrayerLogsForRange } from '../models/prayerModel.js';

const ALADHAN_BASE_URL = process.env.ALADHAN_BASE_URL || 'https://api.aladhan.com/v1';

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function mapTimings(timings) {
  return {
    fajr: timings.Fajr?.slice(0, 5),
    sunrise: timings.Sunrise?.slice(0, 5),
    dhuhr: timings.Dhuhr?.slice(0, 5),
    asr: timings.Asr?.slice(0, 5),
    maghrib: timings.Maghrib?.slice(0, 5),
    isha: timings.Isha?.slice(0, 5)
  };
}

// GET /api/prayers/today?lat=&lng=&method=&madhab=shafii|hanafi&date=YYYY-MM-DD
export const getToday = asyncHandler(async (req, res) => {
  const { lat, lng, date } = req.query;
  const method = Number(req.query.method) || 20;
  const school = req.query.madhab === 'hanafi' ? 1 : 0;
  const targetDate = date || todayISO();

  if (!lat || !lng) throw new ApiError(400, 'Parameter lat dan lng diperlukan');

  const latitude = Number(lat);
  const longitude = Number(lng);

  const cached = await getCachedPrayer({ latitude, longitude, method, date: targetDate });
  if (cached) {
    return res.json({ success: true, data: cached, cached: true });
  }

  const [day, month, year] = [
    new Date(targetDate).getDate(),
    new Date(targetDate).getMonth() + 1,
    new Date(targetDate).getFullYear()
  ];

  try {
    const { data } = await axios.get(`${ALADHAN_BASE_URL}/timings/${day}-${month}-${year}`, {
      params: { latitude, longitude, method, school }
    });

    const timings = mapTimings(data.data.timings);
    const hijri = data.data.date.hijri;
    const hijriDate = `${hijri.day} ${hijri.month.en} ${hijri.year} H`;

    const saved = await cachePrayer({ latitude, longitude, method, date: targetDate, timings, hijriDate });
    res.json({ success: true, data: saved, cached: false });
  } catch (err) {
    throw new ApiError(502, 'Gagal mengambil jadwal sholat dari layanan eksternal', err.message);
  }
});

// GET /api/prayers/by-address?address=Kecamatan,Kota,Provinsi&method=&madhab=
// Used by the manual location picker (province/city/district) - Aladhan geocodes the address
// server-side and returns both prayer timings and the resolved latitude/longitude.
export const getByAddress = asyncHandler(async (req, res) => {
  const { address, date } = req.query;
  const method = Number(req.query.method) || 20;
  const school = req.query.madhab === 'hanafi' ? 1 : 0;
  const targetDate = date || todayISO();

  if (!address) throw new ApiError(400, 'Parameter address diperlukan');

  const [day, month, year] = [
    new Date(targetDate).getDate(),
    new Date(targetDate).getMonth() + 1,
    new Date(targetDate).getFullYear()
  ];

  try {
    const { data } = await axios.get(`${ALADHAN_BASE_URL}/timingsByAddress/${day}-${month}-${year}`, {
      params: { address, method, school }
    });

    const timings = mapTimings(data.data.timings);
    const hijri = data.data.date.hijri;
    const hijriDate = `${hijri.day} ${hijri.month.en} ${hijri.year} H`;
    const { latitude, longitude } = data.data.meta;

    const saved = await cachePrayer({ latitude, longitude, method, date: targetDate, timings, hijriDate });
    res.json({ success: true, data: { ...saved, latitude, longitude } });
  } catch (err) {
    throw new ApiError(502, 'Gagal menemukan lokasi atau mengambil jadwal sholat', err.message);
  }
});

// GET /api/prayers/calendar?lat=&lng=&month=&year=&method=
export const getMonthlyCalendar = asyncHandler(async (req, res) => {
  const { lat, lng } = req.query;
  const method = Number(req.query.method) || 20;
  const school = req.query.madhab === 'hanafi' ? 1 : 0;
  const month = Number(req.query.month) || new Date().getMonth() + 1;
  const year = Number(req.query.year) || new Date().getFullYear();

  if (!lat || !lng) throw new ApiError(400, 'Parameter lat dan lng diperlukan');

  try {
    const { data } = await axios.get(`${ALADHAN_BASE_URL}/calendar/${year}/${month}`, {
      params: { latitude: lat, longitude: lng, method, school }
    });

    const days = data.data.map((d) => ({
      date: d.date.gregorian.date,
      hijri: `${d.date.hijri.day} ${d.date.hijri.month.en} ${d.date.hijri.year}`,
      timings: mapTimings(d.timings)
    }));

    res.json({ success: true, data: days });
  } catch (err) {
    throw new ApiError(502, 'Gagal mengambil kalender sholat', err.message);
  }
});

// GET /api/prayers/qibla?lat=&lng=
export const getQibla = asyncHandler(async (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) throw new ApiError(400, 'Parameter lat dan lng diperlukan');

  try {
    const { data } = await axios.get(`${ALADHAN_BASE_URL}/qibla/${lat}/${lng}`);
    res.json({ success: true, data: { direction: data.data.direction } });
  } catch (err) {
    throw new ApiError(502, 'Gagal menghitung arah kiblat', err.message);
  }
});

// POST /api/prayers/log  { prayer_name, prayer_date, status }
export const logPrayerStatus = asyncHandler(async (req, res) => {
  const { prayer_name, prayer_date, status } = req.body;
  if (!prayer_name || !prayer_date) throw new ApiError(400, 'prayer_name dan prayer_date diperlukan');
  const log = await logPrayer(req.user.id, { prayer_name, prayer_date, status });
  res.json({ success: true, data: log });
});

// GET /api/prayers/log?start=&end=
export const getPrayerLogs = asyncHandler(async (req, res) => {
  const { start, end } = req.query;
  if (!start || !end) throw new ApiError(400, 'Parameter start dan end diperlukan');
  const logs = await getPrayerLogsForRange(req.user.id, start, end);
  res.json({ success: true, data: logs });
});
