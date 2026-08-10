import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout.jsx';
import { AuthLayout } from './layouts/AuthLayout.jsx';
import { AdminLayout } from './layouts/AdminLayout.jsx';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute.jsx';

const Home = lazy(() => import('./pages/Home.jsx'));
const JadwalSholat = lazy(() => import('./pages/JadwalSholat.jsx'));
const Kiblat = lazy(() => import('./pages/Kiblat.jsx'));
const KalenderIslam = lazy(() => import('./pages/KalenderIslam.jsx'));
const DoaHarian = lazy(() => import('./pages/DoaHarian.jsx'));
const AlQuran = lazy(() => import('./pages/AlQuran.jsx'));
const SurahDetail = lazy(() => import('./pages/SurahDetail.jsx'));
const Dzikir = lazy(() => import('./pages/Dzikir.jsx'));
const Artikel = lazy(() => import('./pages/Artikel.jsx'));
const ArtikelDetail = lazy(() => import('./pages/ArtikelDetail.jsx'));
const Profil = lazy(() => import('./pages/Profil.jsx'));
const Pengaturan = lazy(() => import('./pages/Pengaturan.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

const AdminDashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const AdminArticles = lazy(() => import('./pages/admin/Articles.jsx'));
const AdminDuas = lazy(() => import('./pages/admin/Duas.jsx'));
const AdminDzikir = lazy(() => import('./pages/admin/DzikirAdmin.jsx'));
const AdminAnnouncements = lazy(() => import('./pages/admin/Announcements.jsx'));
const AdminNotifications = lazy(() => import('./pages/admin/Notifications.jsx'));
const AdminUsers = lazy(() => import('./pages/admin/Users.jsx'));

function PageLoader() {
  return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="w-10 h-10 border-4 border-emerald-600/30 border-t-emerald-600 rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/jadwal-sholat" element={<JadwalSholat />} />
          <Route path="/kiblat" element={<Kiblat />} />
          <Route path="/kalender-islam" element={<KalenderIslam />} />
          <Route path="/doa-harian" element={<DoaHarian />} />
          <Route path="/al-quran" element={<AlQuran />} />
          <Route path="/al-quran/:nomor" element={<SurahDetail />} />
          <Route path="/dzikir" element={<Dzikir />} />
          <Route path="/artikel" element={<Artikel />} />
          <Route path="/artikel/:slug" element={<ArtikelDetail />} />
          <Route path="/profil" element={<ProtectedRoute><Profil /></ProtectedRoute>} />
          <Route path="/pengaturan" element={<Pengaturan />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="articles" element={<AdminArticles />} />
          <Route path="duas" element={<AdminDuas />} />
          <Route path="dzikir" element={<AdminDzikir />} />
          <Route path="announcements" element={<AdminAnnouncements />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
