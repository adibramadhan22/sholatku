import { useEffect, useState } from 'react';
import { adminApi } from '../../api/endpoints.js';
import { IconUser, IconNewspaper, IconBookOpen, IconMoonStars } from '../../components/Icons.jsx';

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="card flex items-center gap-4">
      <span className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6" />
      </span>
      <div>
        <p className="text-2xl font-extrabold">{value ?? '-'}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminApi.stats().then(({ data }) => setStats(data.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard Admin</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total Pengguna" value={stats?.totalUsers} icon={IconUser} color="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" />
        <StatCard label="Pengguna Baru (7 Hari)" value={stats?.newUsersThisWeek} icon={IconUser} color="bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-400" />
        <StatCard label="Artikel Dipublikasikan" value={stats?.publishedArticles} icon={IconNewspaper} color="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" />
        <StatCard label="Total Artikel" value={stats?.totalArticles} icon={IconNewspaper} color="bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400" />
        <StatCard label="Doa Harian" value={stats?.totalDuas} icon={IconBookOpen} color="bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400" />
        <StatCard label="Dzikir" value={stats?.totalDzikir} icon={IconMoonStars} color="bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-400" />
      </div>

      <div className="card">
        <h2 className="font-bold mb-2">Selamat datang di Panel Admin SholatKu</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Gunakan menu di samping untuk mengelola artikel Islami, doa harian, dzikir, pengumuman, notifikasi, dan pengguna aplikasi.
        </p>
      </div>
    </div>
  );
}
