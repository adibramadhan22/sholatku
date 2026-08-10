import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar.jsx';
import { Navbar } from '../components/Navbar.jsx';
import { BottomNav } from '../components/BottomNav.jsx';
import { useAdzanScheduler } from '../hooks/useAdzanScheduler.js';

export function MainLayout() {
  useAdzanScheduler();

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 px-4 lg:px-8 py-6 pb-24 lg:pb-8 max-w-7xl w-full mx-auto animate-fadeIn">
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
