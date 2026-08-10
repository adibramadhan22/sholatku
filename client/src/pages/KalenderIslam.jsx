import { useEffect, useMemo, useState } from 'react';
import { aladhanApi } from '../api/external.js';
import { islamicEventApi } from '../api/endpoints.js';
import { IconChevronLeft, IconChevronRight } from '../components/Icons.jsx';

const HIJRI_MONTHS = [
  'Muharram', 'Safar', "Rabi'ul Awal", "Rabi'ul Akhir", 'Jumadil Awal', 'Jumadil Akhir',
  'Rajab', "Sya'ban", 'Ramadhan', 'Syawal', "Dzulqa'dah", 'Dzulhijjah'
];

const TYPE_STYLE = {
  'hari-besar': 'bg-emerald-600 text-white',
  'puasa-sunnah': 'bg-sky-500 text-white',
  'puasa-wajib': 'bg-amber-500 text-white',
  'tasyrik': 'bg-violet-500 text-white',
  'lainnya': 'bg-slate-400 text-white'
};

const TYPE_LABEL = {
  'hari-besar': 'Hari Besar',
  'puasa-sunnah': 'Puasa Sunnah',
  'puasa-wajib': 'Puasa Wajib',
  'tasyrik': 'Hari Tasyrik',
  'lainnya': 'Lainnya'
};

export default function KalenderIslam() {
  const [cursor, setCursor] = useState(new Date());
  const [days, setDays] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    islamicEventApi.list().then(({ data }) => setEvents(data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    aladhanApi.gToHCalendar(cursor.getMonth() + 1, cursor.getFullYear())
      .then(setDays)
      .catch(() => setDays([]))
      .finally(() => setLoading(false));
  }, [cursor]);

  const eventMap = useMemo(() => {
    const map = new Map();
    for (const e of events) {
      const key = e.hijri_month === 0 ? `any-${e.hijri_day}` : `${e.hijri_month}-${e.hijri_day}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(e);
    }
    return map;
  }, [events]);

  const findEvents = (hijriDay, hijriMonth) => {
    return [...(eventMap.get(`${hijriMonth}-${hijriDay}`) || []), ...(eventMap.get(`any-${hijriDay}`) || [])];
  };

  const firstDayOffset = days.length ? new Date(days[0].gregorian.date.split('-').reverse().join('-')).getDay() : 0;
  const todayStr = new Date().toISOString().slice(0, 10);

  const monthlyEvents = days
    .map((d) => ({ d, ev: findEvents(Number(d.hijri.day), Number(d.hijri.month.number)) }))
    .filter((x) => x.ev.length > 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Kalender Islam</h1>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className="btn-secondary !px-3 !py-2"><IconChevronLeft className="w-4 h-4" /></button>
          <p className="font-bold text-lg">{cursor.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</p>
          <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} className="btn-secondary !px-3 !py-2"><IconChevronRight className="w-4 h-4" /></button>
        </div>

        {loading ? (
          <div className="grid grid-cols-7 gap-2">{Array.from({ length: 35 }).map((_, i) => <div key={i} className="skeleton h-16" />)}</div>
        ) : (
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
              <div key={d} className="text-xs font-semibold text-slate-400 py-1">{d}</div>
            ))}
            {Array.from({ length: firstDayOffset }).map((_, i) => <div key={`empty-${i}`} />)}
            {days.map((d) => {
              const isoDate = d.gregorian.date.split('-').reverse().join('-');
              const isToday = isoDate === todayStr;
              const ev = findEvents(Number(d.hijri.day), Number(d.hijri.month.number));
              return (
                <div
                  key={isoDate}
                  className={`rounded-lg p-1.5 border text-center transition-colors ${
                    isToday ? 'bg-emerald-600 text-white border-emerald-600' : ev.length ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' : 'border-transparent'
                  }`}
                  title={ev.map((e) => e.name).join(', ')}
                >
                  <p className="text-sm font-bold">{d.gregorian.day}</p>
                  <p className={`text-[10px] ${isToday ? 'text-emerald-100' : 'text-slate-400'}`}>{d.hijri.day}</p>
                  {ev.length > 0 && <span className={`block w-1.5 h-1.5 rounded-full mx-auto mt-0.5 ${isToday ? 'bg-white' : 'bg-emerald-500'}`} />}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="font-bold mb-3">Hari Penting Bulan Ini</h2>
        {monthlyEvents.length === 0 ? (
          <p className="text-sm text-slate-400">Tidak ada hari penting di bulan ini.</p>
        ) : (
          <ul className="space-y-2">
            {monthlyEvents.map(({ d, ev }) => (
              <li key={d.gregorian.date} className="flex items-start gap-3 text-sm">
                <span className="font-semibold w-14 shrink-0">{d.gregorian.day} {d.gregorian.month.en.slice(0, 3)}</span>
                <div className="flex-1 space-y-1">
                  {ev.map((e) => (
                    <div key={e.id} className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${TYPE_STYLE[e.type]}`}>{TYPE_LABEL[e.type]}</span>
                      <span>{e.name}</span>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h2 className="font-bold mb-3">Semua Hari Besar &amp; Puasa</h2>
        <div className="grid sm:grid-cols-2 gap-2">
          {events.map((e) => (
            <div key={e.id} className="flex items-center gap-2 text-sm p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${TYPE_STYLE[e.type]}`}>{TYPE_LABEL[e.type]}</span>
              <span className="truncate">{e.name}</span>
              <span className="text-xs text-slate-400 ml-auto shrink-0">
                {e.hijri_month === 0 ? `${e.hijri_day} tiap bulan` : `${e.hijri_day} ${HIJRI_MONTHS[e.hijri_month - 1]}`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
