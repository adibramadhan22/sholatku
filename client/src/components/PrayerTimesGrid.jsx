import { IconClock, IconSun } from './Icons.jsx';
import { formatTime, PRAYER_ORDER, PRAYER_LABELS, isPrayerActive } from '../utils/time.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { useClock } from '../hooks/useClock.js';
import { SkeletonPrayerGrid } from './Skeleton.jsx';

const emojiMap = { fajr: '🌅', sunrise: '☀️', dhuhr: '🌞', asr: '🌇', maghrib: '🌆', isha: '🌙' };

export function PrayerTimesGrid({ timings, loading }) {
  const { settings } = useSettings();
  const now = useClock();

  if (loading) return <SkeletonPrayerGrid />;
  if (!timings) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {PRAYER_ORDER.map((key) => {
        const active = isPrayerActive(key, timings, now);
        return (
          <div
            key={key}
            className={`card flex flex-col items-center text-center gap-1.5 transition-all duration-300 ${
              active ? 'ring-2 ring-emerald-500 bg-emerald-50/80 dark:bg-emerald-900/30 scale-[1.03]' : ''
            }`}
          >
            <span className="text-2xl">{emojiMap[key]}</span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{PRAYER_LABELS[key]}</span>
            <span className={`text-lg font-bold tabular-nums ${active ? 'text-emerald-700 dark:text-emerald-400' : ''}`}>
              {formatTime(timings[key], settings?.time_format)}
            </span>
            {active && <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">Sekarang</span>}
          </div>
        );
      })}
    </div>
  );
}
