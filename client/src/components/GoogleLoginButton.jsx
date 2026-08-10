import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useNavigate } from 'react-router-dom';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export function GoogleLoginButton() {
  const ref = useRef(null);
  const { googleLogin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!CLIENT_ID || CLIENT_ID.includes('your_google_client_id')) return;

    function init() {
      if (!window.google || !ref.current) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: async (response) => {
          try {
            await googleLogin(response.credential);
            toast.success('Login Google berhasil');
            navigate('/');
          } catch (err) {
            toast.error(err.response?.data?.message || 'Login Google gagal');
          }
        }
      });
      window.google.accounts.id.renderButton(ref.current, { theme: 'outline', size: 'large', width: 320, text: 'continue_with' });
    }

    if (window.google) {
      init();
    } else {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.onload = init;
      document.body.appendChild(script);
    }
  }, [googleLogin, navigate, toast]);

  if (!CLIENT_ID || CLIENT_ID.includes('your_google_client_id')) {
    return (
      <button type="button" disabled className="btn-secondary w-full opacity-60 cursor-not-allowed" title="Konfigurasikan VITE_GOOGLE_CLIENT_ID untuk mengaktifkan">
        Masuk dengan Google (belum dikonfigurasi)
      </button>
    );
  }

  return <div ref={ref} className="flex justify-center" />;
}
