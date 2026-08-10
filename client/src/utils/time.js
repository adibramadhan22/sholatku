export function formatTime(timeStr, format = '24') {
  if (!timeStr) return '--:--';
  const [h, m] = timeStr.split(':').map(Number);
  if (format === '12') {
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
  }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const PRAYER_LABELS = {
  fajr: 'Subuh',
  sunrise: 'Terbit',
  dhuhr: 'Dzuhur',
  asr: 'Ashar',
  maghrib: 'Maghrib',
  isha: 'Isya'
};

export const PRAYER_ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

// Returns { key, label, time, diffMs } of the next upcoming prayer relative to `now`.
// If all of today's prayers have passed, returns tomorrow's Fajr with diff computed against `timings`.
export function getNextPrayer(timings, now = new Date()) {
  if (!timings) return null;
  const todayStr = now.toISOString().slice(0, 10);

  const candidates = PRAYER_ORDER
    .filter((key) => key !== 'sunrise')
    .map((key) => {
      const [h, m] = (timings[key] || '00:00').split(':').map(Number);
      const dt = new Date(`${todayStr}T00:00:00`);
      dt.setHours(h, m, 0, 0);
      return { key, label: PRAYER_LABELS[key], time: timings[key], date: dt };
    });

  const upcoming = candidates.find((c) => c.date.getTime() > now.getTime());
  if (upcoming) {
    return { ...upcoming, diffMs: upcoming.date.getTime() - now.getTime() };
  }

  // All passed today - next is tomorrow's Fajr (approximate diff using today's Fajr time + 24h)
  const fajr = candidates[0];
  const tomorrowFajr = new Date(fajr.date.getTime() + 24 * 60 * 60 * 1000);
  return { ...fajr, date: tomorrowFajr, diffMs: tomorrowFajr.getTime() - now.getTime() };
}

export function formatCountdown(ms) {
  if (ms <= 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function isPrayerActive(key, timings, now = new Date()) {
  if (key === 'sunrise') return false;
  const next = getNextPrayer(timings, now);
  const order = PRAYER_ORDER.filter((k) => k !== 'sunrise');
  const idx = order.indexOf(key);
  const nextIdx = order.indexOf(next?.key);
  if (idx === -1) return false;
  // active if this is the prayer immediately before the next upcoming one, and its time has passed today
  const prevIdx = (nextIdx - 1 + order.length) % order.length;
  return idx === prevIdx && next?.key !== key;
}
