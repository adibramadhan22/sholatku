import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <span className="text-6xl mb-4">🕌</span>
      <h1 className="text-3xl font-extrabold">404</h1>
      <p className="text-slate-500 dark:text-slate-400 mt-2 mb-6">Halaman yang Anda cari tidak ditemukan.</p>
      <Link to="/" className="btn-primary">Kembali ke Beranda</Link>
    </div>
  );
}
