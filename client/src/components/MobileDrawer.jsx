import { NavLink } from 'react-router-dom';
import { IconX } from './Icons.jsx';
import { sidebarLinks } from './Sidebar.jsx';

export function MobileDrawer({ open, onClose }) {
  return (
    <div className={`lg:hidden fixed inset-0 z-50 transition-visibility ${open ? '' : 'pointer-events-none'}`}>
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <aside
        className={`absolute left-0 top-0 h-full w-72 bg-white dark:bg-slate-900 shadow-2xl transition-transform duration-300 flex flex-col ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <span className="flex items-center gap-2 font-extrabold text-emerald-700 dark:text-emerald-400">
            <span className="text-xl">🕌</span> SholatKu
          </span>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-slate-800">
            <IconX className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {sidebarLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon className="w-5 h-5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </div>
  );
}
