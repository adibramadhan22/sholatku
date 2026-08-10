import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import {
  IconHome, IconNewspaper, IconBookOpen, IconMoonStars, IconBell, IconUser, IconLogout, IconMenu, IconX, IconSun, IconCalendar
} from '../components/Icons.jsx';

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: IconHome, end: true },
  { to: '/admin/articles', label: 'Artikel Islami', icon: IconNewspaper },
  { to: '/admin/duas', label: 'Doa Harian', icon: IconBookOpen },
  { to: '/admin/dzikir', label: 'Dzikir', icon: IconMoonStars },
  { to: '/admin/announcements', label: 'Pengumuman', icon: IconCalendar },
  { to: '/admin/notifications', label: 'Notifikasi', icon: IconBell },
  { to: '/admin/users', label: 'Pengguna', icon: IconUser }
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950">
      <aside className={`fixed lg:static z-50 inset-y-0 left-0 w-64 bg-slate-900 text-slate-200 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <Link to="/" className="flex items-center gap-2 font-extrabold text-emerald-400">
            <span className="text-xl">🕌</span> SholatKu Admin
          </Link>
          <button className="lg:hidden" onClick={() => setOpen(false)}><IconX className="w-5 h-5" /></button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {adminLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to} to={to} end={end} onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-slate-800">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-slate-800">
            <IconLogout className="w-5 h-5" /> Keluar
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 lg:px-8 py-3">
          <button className="lg:hidden p-2 -ml-2" onClick={() => setOpen(true)}><IconMenu className="w-6 h-6" /></button>
          <span className="hidden lg:block font-semibold text-slate-600 dark:text-slate-300">Panel Administrasi</span>
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-emerald-50 dark:hover:bg-slate-800">
              {theme === 'dark' ? <IconSun className="w-5 h-5" /> : <IconMoonStars className="w-5 h-5" />}
            </button>
            <span className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </span>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8 animate-fadeIn">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
