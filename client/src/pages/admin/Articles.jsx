import { useEffect, useState } from 'react';
import { articleApi } from '../../api/endpoints.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Modal } from '../../components/Modal.jsx';
import { IconPlus, IconEdit, IconTrash } from '../../components/Icons.jsx';

const EMPTY_FORM = { title: '', slug: '', excerpt: '', content: '', cover_image: '', category: 'umum', tags: '', status: 'draft' };

export default function AdminArticles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    articleApi.listAdmin({ limit: 50 }).then(({ data }) => setArticles(data.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (a) => {
    setEditing(a);
    setForm({ title: a.title, slug: a.slug, excerpt: a.excerpt || '', content: a.content, cover_image: a.cover_image || '', category: a.category, tags: a.tags || '', status: a.status });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await articleApi.update(editing.id, form);
        toast.success('Artikel diperbarui');
      } else {
        await articleApi.create(form);
        toast.success('Artikel dibuat');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan artikel');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (a) => {
    if (!confirm(`Hapus artikel "${a.title}"?`)) return;
    try {
      await articleApi.remove(a.id);
      toast.success('Artikel dihapus');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus artikel');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Artikel Islami</h1>
        <button onClick={openCreate} className="btn-primary"><IconPlus className="w-4 h-4" /> Artikel Baru</button>
      </div>

      <div className="card !p-0 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <th className="p-3">Judul</th><th className="p-3">Kategori</th><th className="p-3">Status</th><th className="p-3">Dilihat</th><th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="p-6 text-center text-slate-400">Memuat...</td></tr>
            ) : articles.length === 0 ? (
              <tr><td colSpan={5} className="p-6 text-center text-slate-400">Belum ada artikel</td></tr>
            ) : articles.map((a) => (
              <tr key={a.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="p-3 font-medium max-w-xs truncate">{a.title}</td>
                <td className="p-3">{a.category}</td>
                <td className="p-3">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${a.status === 'published' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>
                    {a.status === 'published' ? 'Dipublikasikan' : 'Draft'}
                  </span>
                </td>
                <td className="p-3">{a.views}</td>
                <td className="p-3 flex gap-2">
                  <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-slate-800 text-emerald-600"><IconEdit className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(a)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-slate-800 text-red-500"><IconTrash className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Artikel' : 'Artikel Baru'} wide>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="Judul" className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input placeholder="Slug (opsional, otomatis dari judul)" className="input-field" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          <input placeholder="Ringkasan singkat" className="input-field" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
          <input placeholder="URL Gambar Sampul" className="input-field" value={form.cover_image} onChange={(e) => setForm({ ...form, cover_image: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Kategori" className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="draft">Draft</option>
              <option value="published">Publikasikan</option>
            </select>
          </div>
          <input placeholder="Tags (pisahkan dengan koma)" className="input-field" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          <textarea required placeholder="Isi artikel (mendukung HTML dasar: <p>, <b>, <ul>, dll)" rows={8} className="input-field" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? 'Menyimpan...' : 'Simpan Artikel'}</button>
        </form>
      </Modal>
    </div>
  );
}
