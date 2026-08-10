import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { GoogleLoginButton } from '../components/GoogleLoginButton.jsx';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      toast.success('Selamat datang kembali!');
      navigate(location.state?.from?.pathname || '/');
    } catch (err) {
      const details = err.response?.data?.details;
      if (details) {
        setErrors(Object.fromEntries(details.map((d) => [d.field, d.message])));
      } else {
        toast.error(err.response?.data?.message || 'Login gagal');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-center">Masuk ke SholatKu</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-1 block">Email</label>
          <input
            type="email" required className="input-field" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="nama@email.com"
          />
          {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">Kata Sandi</label>
          <input
            type="password" required className="input-field" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="********"
          />
          {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>
      </form>

      <div className="relative flex items-center gap-3">
        <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
        <span className="text-xs text-slate-400">atau</span>
        <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
      </div>

      <GoogleLoginButton />

      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        Belum punya akun? <Link to="/register" className="text-emerald-600 font-semibold hover:underline">Daftar sekarang</Link>
      </p>
    </div>
  );
}
