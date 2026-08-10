import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { quranApi } from '../api/external.js';
import { IconSearch, IconBookOpen, IconBookmark } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { bookmarkApi } from '../api/endpoints.js';

export default function AlQuran() {
  const [surahs, setSurahs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState([]);

  useEffect(() => {
    quranApi.listSurah().then(setSurahs).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user) bookmarkApi.list().then(({ data }) => setBookmarks(data.data)).catch(() => {});
  }, [user]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return surahs.filter((s) => s.namaLatin.toLowerCase().includes(q) || s.arti.toLowerCase().includes(q) || String(s.nomor) === q);
  }, [surahs, search]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Al-Qur'an</h1>

      <div className="relative">
        <IconSearch className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari surat..." className="input-field pl-10" />
      </div>

      {user && bookmarks.length > 0 && (
        <div className="card">
          <h2 className="font-bold mb-3 flex items-center gap-2"><IconBookmark className="w-4 h-4 text-emerald-600" /> Bookmark Ayat</h2>
          <div className="grid sm:grid-cols-2 gap-2">
            {bookmarks.map((b) => (
              <Link key={b.id} to={`/al-quran/${b.surah_number}#ayat-${b.ayat_number}`} className="text-sm px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors">
                {b.surah_name} : Ayat {b.ayat_number}
              </Link>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-3">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-20" />)}</div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {filtered.map((s) => (
            <Link key={s.nomor} to={`/al-quran/${s.nomor}`} className="card flex items-center gap-4 hover:shadow-glass hover:-translate-y-0.5">
              <span className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold shrink-0">
                {s.nomor}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate">{s.namaLatin} <span className="text-slate-400 font-normal">({s.arti})</span></p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{s.tempatTurun === 'mekah' ? 'Makkiyah' : 'Madaniyah'} &middot; {s.jumlahAyat} ayat</p>
              </div>
              <span dir="rtl" className="font-arabic text-xl text-emerald-700 dark:text-emerald-400 shrink-0">{s.nama}</span>
            </Link>
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <p className="text-center text-slate-400 py-10 flex flex-col items-center gap-2">
          <IconBookOpen className="w-8 h-8" /> Surat tidak ditemukan
        </p>
      )}
    </div>
  );
}
