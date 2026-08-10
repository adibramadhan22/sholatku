import { useEffect, useState } from 'react';
import { dzikirApi } from '../api/endpoints.js';
import { TasbihCounter } from '../components/TasbihCounter.jsx';
import { SkeletonCard } from '../components/Skeleton.jsx';

const TABS = [
  { key: 'pagi', label: 'Dzikir Pagi' },
  { key: 'petang', label: 'Dzikir Petang' },
  { key: 'setelah-sholat', label: 'Setelah Sholat' },
  { key: 'tasbih', label: 'Tasbih Digital' }
];

export default function Dzikir() {
  const [tab, setTab] = useState('pagi');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tab === 'tasbih') return;
    setLoading(true);
    dzikirApi.list({ category: tab }).then(({ data }) => setItems(data.data)).finally(() => setLoading(false));
  }, [tab]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dzikir</h1>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              tab === t.key ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'tasbih' ? (
        <TasbihCounter />
      ) : loading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : (
        <div className="space-y-4">
          {items.map((d) => (
            <div key={d.id} className="card space-y-3">
              <p dir="rtl" className="font-arabic text-2xl leading-loose text-right">{d.arabic}</p>
              <p className="text-sm italic text-slate-500 dark:text-slate-400">{d.latin}</p>
              <p className="text-sm">{d.translation_id}</p>
              {d.repeat_count > 1 && (
                <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400">
                  Dibaca {d.repeat_count}x
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
