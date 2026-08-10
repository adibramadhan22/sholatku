import { useEffect, useRef, useState } from 'react';
import { IconBell } from './Icons.jsx';
import { notificationApi } from '../api/endpoints.js';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  const load = async () => {
    try {
      const { data } = await notificationApi.list({ limit: 10 });
      setItems(data.data);
      setUnread(data.unread);
    } catch { /* silent */ }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleOpen = async () => {
    setOpen((o) => !o);
    if (!open && unread > 0) {
      await notificationApi.markAllRead();
      setUnread(0);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={handleOpen} className="relative p-2 rounded-xl hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors" aria-label="Notifikasi">
        <IconBell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto card p-2 animate-fadeIn z-50">
          <div className="px-2 py-1.5 font-semibold text-sm text-slate-700 dark:text-slate-200">Notifikasi</div>
          {items.length === 0 ? (
            <p className="px-2 py-4 text-sm text-slate-400 text-center">Belum ada notifikasi</p>
          ) : (
            items.map((n) => (
              <div key={n.id} className="px-3 py-2.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{n.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{n.body}</p>
                <p className="text-[10px] text-slate-400 mt-1">{new Date(n.created_at).toLocaleString('id-ID')}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
