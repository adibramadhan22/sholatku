import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useClock } from '../hooks/useClock.js';
import { usePrayerTimes } from '../hooks/usePrayerTimes.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { CountdownCard } from '../components/CountdownCard.jsx';
import { PrayerTimesGrid } from '../components/PrayerTimesGrid.jsx';
import { LocationPicker } from '../components/LocationPicker.jsx';
import { announcementApi } from '../api/endpoints.js';
import {
  IconClock, IconCompass, IconCalendar, IconBookOpen, IconMoonStars, IconNewspaper, IconChevronRight
} from '../components/Icons.jsx';

const quickLinks = [
  { to: '/jadwal-sholat', label: 'Jadwal Sholat', icon: IconClock, color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' },
  { to: '/kiblat', label: 'Arah Kiblat', icon: IconCompass, color: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-400' },
  { to: '/kalender-islam', label: 'Kalender Islam', icon: IconCalendar, color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400' },
  { to: '/doa-harian', label: 'Doa Harian', icon: IconBookOpen, color: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400' },
  { to: '/dzikir', label: 'Dzikir', icon: IconMoonStars, color: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-400' },
  { to: '/artikel', label: 'Artikel Islami', icon: IconNewspaper, color: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400' }
];

export default function Home() {
  const now = useClock();
  const { settings } = useSettings();
  const { data, loading, error } = usePrayerTimes();
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    announcementApi.listActive().then(({ data }) => setAnnouncements(data.data)).catch(() => {});
  }, []);

  const gregorian = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const clockStr = now.toLocaleTimeString(settings?.time_format === '12' ? 'en-US' : 'id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="space-y-6">
      {announcements.map((a) => (
        <div key={a.id} className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
          <span className="font-semibold">{a.title}: </span>{a.message}
        </div>
      ))}

      <div className="card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{gregorian}</p>
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{data?.hijri_date || 'Memuat tanggal Hijriah...'}</p>
          <div className="mt-2"><LocationPicker /></div>
        </div>
        <div className="text-right">
          <p className="text-4xl font-extrabold tabular-nums tracking-tight">{clockStr}</p>
          <p className="text-xs text-slate-400">Waktu saat ini</p>
        </div>
      </div>

      {!settings?.location ? (
        <div className="card text-center py-10">
          <p className="text-lg font-semibold mb-2">Aktifkan lokasi untuk melihat jadwal sholat</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Gunakan GPS atau pilih provinsi, kota, dan kecamatan Anda.</p>
          <LocationPicker />
        </div>
      ) : error ? (
        <div className="card text-center py-8 text-red-500">{error}</div>
      ) : (
        <>
          <CountdownCard timings={data} />
          <PrayerTimesGrid timings={data} loading={loading} />
        </>
      )}

      <div>
        <h2 className="text-lg font-bold mb-3">Menu Cepat</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickLinks.map(({ to, label, icon: Icon, color }) => (
            <Link key={to} to={to} className="card flex flex-col items-center gap-2 text-center hover:-translate-y-1 hover:shadow-glass">
              <span className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </span>
              <span className="text-xs font-semibold">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      <Link to="/artikel" className="card flex items-center justify-between hover:shadow-glass">
        <div>
          <p className="font-semibold">Baca Artikel Islami Terbaru</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Perkaya wawasan keislaman Anda hari ini</p>
        </div>
        <IconChevronRight className="w-5 h-5 text-emerald-600" />
      </Link>
    </div>
  );
}
