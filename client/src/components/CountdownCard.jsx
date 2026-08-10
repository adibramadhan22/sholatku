import { useClock } from '../hooks/useClock.js';
import { getNextPrayer, formatCountdown, formatTime } from '../utils/time.js';
import { useSettings } from '../context/SettingsContext.jsx';

export function CountdownCard({ timings }) {
  const now = useClock();
  const { settings } = useSettings();

  if (!timings) return null;
  const next = getNextPrayer(timings, now);
  if (!next) return null;

  return (
    <div className="card !bg-gradient-to-br !from-emerald-600 !to-emerald-800 !text-white !border-0 shadow-glass">
      <p className="text-emerald-100 text-sm font-medium">Menuju waktu {next.label}</p>
      <p className="text-4xl sm:text-5xl font-extrabold tabular-nums mt-2 tracking-tight">{formatCountdown(next.diffMs)}</p>
      <p className="text-emerald-100 text-sm mt-2">
        {next.label} pukul {formatTime(next.time, settings?.time_format)}
      </p>
    </div>
  );
}
