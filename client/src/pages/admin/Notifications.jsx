import { useEffect, useState } from 'react';
import { notificationApi } from '../../api/endpoints.js';
import { useToast } from '../../context/ToastContext.jsx';
import { IconBell } from '../../components/Icons.jsx';

export default function AdminNotifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', body: '', type: 'admin' });
  const [sending, setSending] = useState(false);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    notificationApi.listAdmin({ limit: 30 }).then(({ data }) => setItems(data.data)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await notificationApi.send(form);
      toast.success('Notifikasi terkirim ke semua pengguna');
      setForm({ title: '', body: '', type: 'admin' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mengirim notifikasi');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Kirim Notifikasi</h1>

      <form onSubmit={handleSend} className="card space-y-3">
        <input required placeholder="Judul notifikasi" className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea required placeholder="Isi pesan" rows={3} className="input-field" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        <button type="submit" disabled={sending} className="btn-primary">
          <IconBell className="w-4 h-4" /> {sending ? 'Mengirim...' : 'Kirim ke Semua Pengguna'}
        </button>
      </form>

      <div className="card">
        <h2 className="font-bold mb-3">Riwayat Notifikasi</h2>
        {loading ? (
          <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-14" />)}</div>
        ) : items.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">Belum ada notifikasi terkirim</p>
        ) : (
          <div className="space-y-2">
            {items.map((n) => (
              <div key={n.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <p className="font-medium text-sm">{n.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{n.body}</p>
                <p className="text-[10px] text-slate-400 mt-1">{new Date(n.created_at).toLocaleString('id-ID')} &middot; {n.user_id ? 'Personal' : 'Broadcast'}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
