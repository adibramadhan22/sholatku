import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { articleApi } from '../api/endpoints.js';
import { IconSearch, IconNewspaper } from '../components/Icons.jsx';

export default function Artikel() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    const timeout = setTimeout(() => {
      articleApi.list({ search, limit: 20 }).then(({ data }) => setArticles(data.data)).finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Artikel Islami</h1>

      <div className="relative">
        <IconSearch className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari artikel..." className="input-field pl-10" />
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-56" />)}</div>
      ) : articles.length === 0 ? (
        <p className="text-center text-slate-400 py-16 flex flex-col items-center gap-2"><IconNewspaper className="w-8 h-8" /> Belum ada artikel.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {articles.map((a) => (
            <Link key={a.id} to={`/artikel/${a.slug}`} className="card overflow-hidden !p-0 hover:shadow-glass hover:-translate-y-1 flex flex-col">
              <div className="h-36 bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white overflow-hidden">
                {a.cover_image ? <img src={a.cover_image} alt={a.title} className="w-full h-full object-cover" /> : <IconNewspaper className="w-10 h-10 opacity-70" />}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">{a.category}</span>
                <h3 className="font-bold mt-1 line-clamp-2">{a.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 flex-1">{a.excerpt}</p>
                <div className="flex items-center justify-between text-xs text-slate-400 mt-3">
                  <span>{a.author_name || 'Admin'}</span>
                  <span>{new Date(a.published_at || a.created_at).toLocaleDateString('id-ID')}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
