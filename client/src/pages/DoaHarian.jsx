import { useEffect, useMemo, useState } from 'react';
import { duaApi } from '../api/endpoints.js';
import { IconSearch } from '../components/Icons.jsx';
import { SkeletonCard } from '../components/Skeleton.jsx';

const CATEGORY_LABELS = {
  'sebelum-makan': 'Sebelum Makan',
  'sesudah-makan': 'Sesudah Makan',
  'sebelum-tidur': 'Sebelum Tidur',
  'bangun-tidur': 'Bangun Tidur',
  'keluar-rumah': 'Keluar Rumah',
  'masuk-rumah': 'Masuk Rumah',
  'masuk-masjid': 'Masuk Masjid',
  'keluar-masjid': 'Keluar Masjid',
  'bepergian': 'Bepergian',
  'naik-kendaraan': 'Naik Kendaraan'
};

export default function DoaHarian() {
  const [duas, setDuas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('semua');

  useEffect(() => {
    duaApi.list().then(({ data }) => setDuas(data.data)).finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => ['semua', ...new Set(duas.map((d) => d.category))], [duas]);

  const filtered = duas.filter((d) => {
    const matchCategory = activeCategory === 'semua' || d.category === activeCategory;
    const matchSearch = d.title.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Doa Harian</h1>

      <div className="relative">
        <IconSearch className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari doa..." className="input-field pl-10"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setActiveCategory(c)}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              activeCategory === c ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {c === 'semua' ? 'Semua' : CATEGORY_LABELS[c] || c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-slate-400 py-10">Doa tidak ditemukan.</p>
      ) : (
        <div className="space-y-4">
          {filtered.map((d) => (
            <div key={d.id} className="card space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-emerald-700 dark:text-emerald-400">{d.title}</h3>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400">
                  {CATEGORY_LABELS[d.category] || d.category}
                </span>
              </div>
              <p dir="rtl" className="font-arabic text-2xl leading-loose text-right">{d.arabic}</p>
              <p className="text-sm italic text-slate-500 dark:text-slate-400">{d.latin}</p>
              <p className="text-sm">{d.translation_id}</p>
              {d.source && <p className="text-xs text-slate-400">Sumber: {d.source}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
