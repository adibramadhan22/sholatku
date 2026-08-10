import { Outlet, Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import { IconMoonStars, IconSun } from '../components/Icons.jsx';

export function AuthLayout() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950 px-4 py-10 relative overflow-hidden">
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-emerald-600/20 rounded-full blur-3xl" />

      <button onClick={toggleTheme} className="absolute top-5 right-5 p-2.5 rounded-xl glass shadow-soft" aria-label="Ganti tema">
        {theme === 'dark' ? <IconSun className="w-5 h-5" /> : <IconMoonStars className="w-5 h-5" />}
      </button>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
            <span className="text-3xl">🕌</span> SholatKu
          </Link>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Jadwal sholat, doa, dan Al-Qur'an dalam satu aplikasi</p>
        </div>
        <div className="card !p-8 animate-fadeIn">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
