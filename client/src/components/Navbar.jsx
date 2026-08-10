import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { IconMenu, IconX, IconMoonStars, IconSun, IconLogout, IconShield } from './Icons.jsx';
import { NotificationBell } from './NotificationBell.jsx';
import { MobileDrawer } from './MobileDrawer.jsx';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout, isAdmin } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-30 glass border-b border-slate-200/70 dark:border-slate-800">
        <div className="flex items-center justify-between px-4 lg:px-8 py-3">
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-emerald-50 dark:hover:bg-slate-800" onClick={() => setDrawerOpen(true)} aria-label="Buka menu">
              <IconMenu className="w-6 h-6" />
            </button>
            <Link to="/" className="lg:hidden flex items-center gap-1.5 font-extrabold text-emerald-700 dark:text-emerald-400">
              <span className="text-xl">🕌</span> SholatKu
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors" aria-label="Ganti tema">
              {theme === 'dark' ? <IconSun className="w-5 h-5" /> : <IconMoonStars className="w-5 h-5" />}
            </button>

            {user && <NotificationBell />}

            {user ? (
              <div className="relative">
                <button onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-xl hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors">
                  <span className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold overflow-hidden">
                    {user.avatar_url ? <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" /> : user.name?.[0]?.toUpperCase()}
                  </span>
                  <span className="hidden sm:block text-sm font-medium">{user.name}</span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-52 card p-2 animate-fadeIn z-50">
                    <Link to="/profil" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm hover:bg-emerald-50 dark:hover:bg-slate-800">Profil Saya</Link>
                    <Link to="/pengaturan" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm hover:bg-emerald-50 dark:hover:bg-slate-800">Pengaturan</Link>
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-emerald-50 dark:hover:bg-slate-800 text-emerald-600">
                        <IconShield className="w-4 h-4" /> Dashboard Admin
                      </Link>
                    )}
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-red-50 dark:hover:bg-slate-800 text-red-500">
                      <IconLogout className="w-4 h-4" /> Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary !py-2 !px-4 text-sm">Masuk</Link>
            )}
          </div>
        </div>
      </header>
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
