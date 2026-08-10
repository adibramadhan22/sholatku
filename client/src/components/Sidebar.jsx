import { NavLink } from 'react-router-dom';
import {
  IconHome, IconClock, IconCompass, IconCalendar, IconBookOpen, IconMoonStars, IconNewspaper, IconUser, IconSettings
} from './Icons.jsx';

const links = [
  { to: '/', label: 'Beranda', icon: IconHome, end: true },
  { to: '/jadwal-sholat', label: 'Jadwal Sholat', icon: IconClock },
  { to: '/kiblat', label: 'Arah Kiblat', icon: IconCompass },
  { to: '/kalender-islam', label: 'Kalender Islam', icon: IconCalendar },
  { to: '/doa-harian', label: 'Doa Harian', icon: IconBookOpen },
  { to: '/al-quran', label: "Al-Qur'an", icon: IconBookOpen },
  { to: '/dzikir', label: 'Dzikir', icon: IconMoonStars },
  { to: '/artikel', label: 'Artikel Islami', icon: IconNewspaper },
  { to: '/profil', label: 'Profil', icon: IconUser },
  { to: '/pengaturan', label: 'Pengaturan', icon: IconSettings }
];

export function Sidebar() {
  return (
    <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 h-screen sticky top-0 border-r border-slate-200/70 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 backdrop-blur-xl">
      <div className="flex items-center gap-2 px-6 py-5">
        <span className="text-2xl">🕌</span>
        <span className="text-xl font-extrabold tracking-tight text-emerald-700 dark:text-emerald-400">SholatKu</span>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon className="w-5 h-5 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="px-4 py-4 text-xs text-slate-400 border-t border-slate-200/70 dark:border-slate-800">
        SholatKu &copy; {new Date().getFullYear()}
      </div>
    </aside>
  );
}

export { links as sidebarLinks };
