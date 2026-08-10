import { useEffect, useState } from 'react';
import { usePrayerTimes } from '../hooks/usePrayerTimes.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { CountdownCard } from '../components/CountdownCard.jsx';
import { PrayerTimesGrid } from '../components/PrayerTimesGrid.jsx';
import { LocationPicker } from '../components/LocationPicker.jsx';
import { prayerApi } from '../api/endpoints.js';
import { formatTime, PRAYER_ORDER, PRAYER_LABELS } from '../utils/time.js';
import { IconChevronLeft, IconChevronRight } from '../components/Icons.jsx';
import { SkeletonCard } from '../components/Skeleton.jsx';

function toISODate(d) { return d.toISOString().slice(0, 10); }

export default function JadwalSholat() {
  const { settings } = useSettings();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const dateStr = toISODate(selectedDate);
  const isToday = dateStr === toISODate(new Date());

  const { data, loading, error } = usePrayerTimes(isToday ? undefined : dateStr);

  const [monthly, setMonthly] = useState([]);
  const [monthlyLoading, setMonthlyLoading] = useState(false);

  useEffect(() => {
    if (!settings?.location) return;
    setMonthlyLoading(true);
    prayerApi.calendar({
      lat: settings.location.latitude,
      lng: settings.location.longitude,
      month: selectedDate.getMonth() + 1,
      year: selectedDate.getFullYear(),
      method: settings.calculation_method,
      madhab: settings.asr_madhab
    }).then(({ data }) => setMonthly(data.data)).catch(() => {}).finally(() => setMonthlyLoading(false));
  }, [settings?.location, settings?.calculation_method, settings?.asr_madhab, selectedDate]);

  const shiftDate = (days) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Jadwal Sholat</h1>
        <LocationPicker compact />
      </div>

      {!settings?.location ? (
        <div className="card text-center py-10">
          <p className="font-semibold mb-3">Pilih lokasi terlebih dahulu untuk melihat jadwal sholat</p>
          <LocationPicker />
        </div>
      ) : (
        <>
          <div className="card flex items-center justify-between">
            <button onClick={() => shiftDate(-1)} className="btn-secondary !px-3 !py-2"><IconChevronLeft className="w-4 h-4" /></button>
            <div className="text-center">
              <p className="font-semibold">{selectedDate.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
              {!isToday && <button onClick={() => setSelectedDate(new Date())} className="text-xs text-emerald-600 hover:underline mt-1">Kembali ke hari ini</button>}
            </div>
            <button onClick={() => shiftDate(1)} className="btn-secondary !px-3 !py-2"><IconChevronRight className="w-4 h-4" /></button>
          </div>

          {loading ? <SkeletonCard /> : error ? <div className="card text-red-500 text-center py-6">{error}</div> : (
            <>
              {isToday && <CountdownCard timings={data} />}
              <PrayerTimesGrid timings={data} loading={loading} />
            </>
          )}

          <div className="card">
            <h2 className="font-bold mb-4">Jadwal Bulan {selectedDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</h2>
            {monthlyLoading ? (
              <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-10" />)}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                      <th className="py-2 pr-3">Tanggal</th>
                      {PRAYER_ORDER.map((k) => <th key={k} className="py-2 px-2 text-center">{PRAYER_LABELS[k]}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {monthly.map((day) => {
                      const isRowToday = day.date.split('-').reverse().join('-') === toISODate(new Date());
                      return (
                        <tr key={day.date} className={`border-b border-slate-100 dark:border-slate-800 ${isRowToday ? 'bg-emerald-50 dark:bg-emerald-900/20 font-semibold' : ''}`}>
                          <td className="py-2 pr-3 whitespace-nowrap">{day.date}</td>
                          {PRAYER_ORDER.map((k) => (
                            <td key={k} className="py-2 px-2 text-center tabular-nums">{formatTime(day.timings[k], settings?.time_format)}</td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
