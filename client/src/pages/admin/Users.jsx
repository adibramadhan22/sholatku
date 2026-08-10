import { useEffect, useState } from 'react';
import { adminApi } from '../../api/endpoints.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { IconSearch, IconTrash } from '../../components/Icons.jsx';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { user: me } = useAuth();
  const toast = useToast();

  const load = () => {
    setLoading(true);
    adminApi.listUsers({ search, limit: 50 }).then(({ data }) => setUsers(data.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleRoleToggle = async (u) => {
    const newRole = u.role === 'admin' ? 'user' : 'admin';
    try {
      await adminApi.setUserRole(u.id, newRole);
      toast.success(`Role diubah menjadi ${newRole}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mengubah role');
    }
  };

  const handleActiveToggle = async (u) => {
    try {
      await adminApi.setUserActive(u.id, !u.is_active);
      toast.success('Status pengguna diperbarui');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memperbarui status');
    }
  };

  const handleDelete = async (u) => {
    if (!confirm(`Hapus pengguna "${u.name}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    try {
      await adminApi.deleteUser(u.id);
      toast.success('Pengguna dihapus');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus pengguna');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Kelola Pengguna</h1>

      <div className="relative">
        <IconSearch className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau email..." className="input-field pl-10" />
      </div>

      <div className="card !p-0 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
              <th className="p-3">Nama</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="p-6 text-center text-slate-400">Memuat...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={5} className="p-6 text-center text-slate-400">Tidak ada pengguna ditemukan</td></tr>
            ) : users.map((u) => (
              <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="p-3 font-medium">{u.name}</td>
                <td className="p-3 text-slate-500 dark:text-slate-400">{u.email}</td>
                <td className="p-3">
                  <button
                    disabled={u.id === me.id}
                    onClick={() => handleRoleToggle(u)}
                    className={`text-xs font-bold px-2 py-0.5 rounded-full disabled:opacity-50 ${u.role === 'admin' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}
                  >
                    {u.role}
                  </button>
                </td>
                <td className="p-3">
                  <button
                    disabled={u.id === me.id}
                    onClick={() => handleActiveToggle(u)}
                    className={`text-xs font-bold px-2 py-0.5 rounded-full disabled:opacity-50 ${u.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30'}`}
                  >
                    {u.is_active ? 'Aktif' : 'Nonaktif'}
                  </button>
                </td>
                <td className="p-3">
                  <button disabled={u.id === me.id} onClick={() => handleDelete(u)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-slate-800 text-red-500 disabled:opacity-30">
                    <IconTrash className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
