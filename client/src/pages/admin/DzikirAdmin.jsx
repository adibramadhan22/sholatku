import { useEffect, useState } from 'react';
import { dzikirApi } from '../../api/endpoints.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Modal } from '../../components/Modal.jsx';
import { IconPlus, IconEdit, IconTrash } from '../../components/Icons.jsx';

const EMPTY_FORM = { category: 'pagi', arabic: '', latin: '', translation_id: '', repeat_count: 1, order_index: 0 };

export default function AdminDzikir() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    // dzikirApi.list() only returns active items across all categories - sufficient for admin listing
    Promise.all(['pagi', 'petang', 'setelah-sholat', 'umum'].map((c) => dzikirApi.list({ category: c }).then((r) => r.data.data)))
      .then((results) => setItems(results.flat()))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (d) => { setEditing(d); setForm(d); setModalOpen(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) { await dzikirApi.update(editing.id, form); toast.success('Dzikir diperbarui'); }
      else { await dzikirApi.create(form); toast.success('Dzikir ditambahkan'); }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan dzikir');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (d) => {
    if (!confirm('Hapus dzikir ini?')) return;
    await dzikirApi.remove(d.id);
    toast.success('Dzikir dihapus');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dzikir</h1>
        <button onClick={openCreate} className="btn-primary"><IconPlus className="w-4 h-4" /> Dzikir Baru</button>
      </div>

      <div className="card !p-0 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <th className="p-3">Kategori</th><th className="p-3">Latin</th><th className="p-3">Ulangi</th><th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="p-6 text-center text-slate-400">Memuat...</td></tr>
            ) : items.map((d) => (
              <tr key={d.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="p-3 capitalize">{d.category}</td>
                <td className="p-3 max-w-sm truncate">{d.latin}</td>
                <td className="p-3">{d.repeat_count}x</td>
                <td className="p-3 flex gap-2">
                  <button onClick={() => openEdit(d)} className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-slate-800 text-emerald-600"><IconEdit className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(d)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-slate-800 text-red-500"><IconTrash className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Dzikir' : 'Dzikir Baru'} wide>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="pagi">Pagi</option>
              <option value="petang">Petang</option>
              <option value="setelah-sholat">Setelah Sholat</option>
              <option value="umum">Umum</option>
            </select>
            <input type="number" min={1} placeholder="Jumlah Pengulangan" className="input-field" value={form.repeat_count} onChange={(e) => setForm({ ...form, repeat_count: Number(e.target.value) })} />
          </div>
          <textarea required dir="rtl" placeholder="Teks Arab" rows={2} className="input-field font-arabic text-xl" value={form.arabic} onChange={(e) => setForm({ ...form, arabic: e.target.value })} />
          <textarea required placeholder="Latin" rows={2} className="input-field" value={form.latin} onChange={(e) => setForm({ ...form, latin: e.target.value })} />
          <textarea required placeholder="Terjemahan Indonesia" rows={2} className="input-field" value={form.translation_id} onChange={(e) => setForm({ ...form, translation_id: e.target.value })} />
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? 'Menyimpan...' : 'Simpan Dzikir'}</button>
        </form>
      </Modal>
    </div>
  );
}
