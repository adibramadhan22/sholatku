import { useEffect, useState } from 'react';
import { announcementApi } from '../../api/endpoints.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Modal } from '../../components/Modal.jsx';
import { IconPlus, IconTrash } from '../../components/Icons.jsx';

const EMPTY_FORM = { title: '', message: '', starts_at: '', ends_at: '' };

export default function AdminAnnouncements() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    announcementApi.listAdmin().then(({ data }) => setItems(data.data)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await announcementApi.create(form);
      toast.success('Pengumuman dibuat');
      setModalOpen(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal membuat pengumuman');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (a) => {
    await announcementApi.update(a.id, { is_active: a.is_active ? 0 : 1 });
    load();
  };

  const handleDelete = async (a) => {
    if (!confirm(`Hapus pengumuman "${a.title}"?`)) return;
    await announcementApi.remove(a.id);
    toast.success('Pengumuman dihapus');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pengumuman</h1>
        <button onClick={() => setModalOpen(true)} className="btn-primary"><IconPlus className="w-4 h-4" /> Pengumuman Baru</button>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-16" />)}</div>
      ) : items.length === 0 ? (
        <p className="text-center text-slate-400 py-10">Belum ada pengumuman</p>
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <div key={a.id} className="card flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold">{a.title}</p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${a.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>
                    {a.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{a.message}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => toggleActive(a)} className="btn-secondary !py-1.5 !px-3 text-xs">{a.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                <button onClick={() => handleDelete(a)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-slate-800 text-red-500"><IconTrash className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Pengumuman Baru">
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="Judul" className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea required placeholder="Isi pesan" rows={3} className="input-field" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400">Mulai (opsional)</label>
              <input type="datetime-local" className="input-field" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-slate-400">Berakhir (opsional)</label>
              <input type="datetime-local" className="input-field" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? 'Menyimpan...' : 'Buat Pengumuman'}</button>
        </form>
      </Modal>
    </div>
  );
}
