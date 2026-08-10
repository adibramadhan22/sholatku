import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { articleApi } from '../api/endpoints.js';
import { IconChevronLeft } from '../components/Icons.jsx';

export default function ArtikelDetail() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    articleApi.getBySlug(slug)
      .then(({ data }) => setArticle(data.data))
      .catch(() => setError('Artikel tidak ditemukan'))
      .finally(() => setLoading(false));
    window.scrollTo({ top: 0 });
  }, [slug]);

  if (loading) return <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-24" />)}</div>;
  if (error || !article) return <p className="text-center text-slate-400 py-16">{error}</p>;

  return (
    <article className="max-w-3xl mx-auto space-y-6">
      <Link to="/artikel" className="text-sm text-emerald-600 hover:underline flex items-center gap-1"><IconChevronLeft className="w-4 h-4" /> Kembali ke Artikel</Link>

      {article.cover_image && <img src={article.cover_image} alt={article.title} className="w-full h-64 object-cover rounded-2xl shadow-soft" />}

      <div>
        <span className="text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">{article.category}</span>
        <h1 className="text-3xl font-extrabold mt-1">{article.title}</h1>
        <div className="flex items-center gap-3 text-sm text-slate-400 mt-2">
          <span>{article.author_name || 'Admin'}</span>
          <span>&middot;</span>
          <span>{new Date(article.published_at || article.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <span>&middot;</span>
          <span>{article.views} dibaca</span>
        </div>
      </div>

      <div className="card prose prose-emerald dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: article.content }} />
    </article>
  );
}
