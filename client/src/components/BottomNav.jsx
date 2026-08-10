import { NavLink } from 'react-router-dom';
import { IconHome, IconClock, IconCompass, IconBookOpen, IconUser } from './Icons.jsx';

const links = [
  { to: '/', label: 'Beranda', icon: IconHome, end: true },
  { to: '/jadwal-sholat', label: 'Jadwal', icon: IconClock },
  { to: '/kiblat', label: 'Kiblat', icon: IconCompass },
  { to: '/al-quran', label: "Qur'an", icon: IconBookOpen },
  { to: '/profil', label: 'Profil', icon: IconUser }
];

export function BottomNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 glass border-t border-slate-200/70 dark:border-slate-800 px-2 py-2 flex justify-around">
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
              isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
            }`
          }
        >
          <Icon className="w-5 h-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
