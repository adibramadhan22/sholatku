import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { userApi } from '../api/endpoints.js';
import { IconUser } from '../components/Icons.jsx';

export default function Profil() {
  const { user, setUser, logout } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);
  const [pwError, setPwError] = useState('');

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await userApi.updateProfile({ name });
      setUser((prev) => ({ ...prev, ...data.data }));
      toast.success('Profil berhasil diperbarui');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memperbarui profil');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwError('');
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('Konfirmasi kata sandi tidak cocok');
      return;
    }
    setSavingPw(true);
    try {
      await userApi.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Kata sandi berhasil diubah, silakan masuk kembali');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      await logout();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mengubah kata sandi');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Profil Saya</h1>

      <div className="card flex items-center gap-4">
        <span className="w-16 h-16 rounded-full bg-emerald-600 text-white flex items-center justify-center text-2xl font-bold overflow-hidden shrink-0">
          {user?.avatar_url ? <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" /> : (user?.name?.[0]?.toUpperCase() || <IconUser className="w-7 h-7" />)}
        </span>
        <div>
          <p className="font-bold text-lg">{user?.name}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
          <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400">
            {user?.role}
          </span>
        </div>
      </div>

      <form onSubmit={handleProfileSubmit} className="card space-y-4">
        <h2 className="font-bold">Edit Profil</h2>
        <div>
          <label className="text-sm font-medium mb-1 block">Nama Lengkap</label>
          <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <button type="submit" disabled={savingProfile} className="btn-primary">{savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
      </form>

      {(
        <form onSubmit={handlePasswordSubmit} className="card space-y-4">
          <h2 className="font-bold">Ubah Kata Sandi</h2>
          <div>
            <label className="text-sm font-medium mb-1 block">Kata Sandi Saat Ini</label>
            <input type="password" required className="input-field" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Kata Sandi Baru</label>
            <input type="password" required minLength={8} className="input-field" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Konfirmasi Kata Sandi Baru</label>
            <input type="password" required className="input-field" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} />
          </div>
          {pwError && <p className="text-xs text-red-500">{pwError}</p>}
          <button type="submit" disabled={savingPw} className="btn-primary">{savingPw ? 'Menyimpan...' : 'Ubah Kata Sandi'}</button>
        </form>
      )}
    </div>
  );
}
