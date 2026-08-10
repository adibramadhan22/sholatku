import { useEffect, useState } from 'react';
import { useSettings } from '../context/SettingsContext.jsx';
import { useDeviceOrientation } from '../hooks/useDeviceOrientation.js';
import { prayerApi } from '../api/endpoints.js';
import { LocationPicker } from '../components/LocationPicker.jsx';
import { IconCompass } from '../components/Icons.jsx';

export default function Kiblat() {
  const { settings } = useSettings();
  const { heading, supported, permission, requestAccess } = useDeviceOrientation();
  const [qibla, setQibla] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!settings?.location) { setLoading(false); return; }
    setLoading(true);
    prayerApi.qibla({ lat: settings.location.latitude, lng: settings.location.longitude })
      .then(({ data }) => setQibla(data.data.direction))
      .catch(() => setQibla(null))
      .finally(() => setLoading(false));
  }, [settings?.location]);

  const rotation = heading !== null && qibla !== null ? qibla - heading : qibla ?? 0;

  return (
    <div className="max-w-lg mx-auto space-y-6 text-center">
      <h1 className="text-2xl font-bold">Arah Kiblat</h1>
      <p className="text-slate-500 dark:text-slate-400 text-sm">Arahkan perangkat Anda secara datar untuk menemukan arah Kiblat yang akurat.</p>

      {!settings?.location ? (
        <div className="card py-10">
          <p className="font-semibold mb-3">Pilih lokasi terlebih dahulu</p>
          <LocationPicker />
        </div>
      ) : loading ? (
        <div className="card py-16"><div className="w-10 h-10 mx-auto border-4 border-emerald-600/30 border-t-emerald-600 rounded-full animate-spin" /></div>
      ) : (
        <div className="card !p-8">
          <div className="relative w-64 h-64 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-emerald-200 dark:border-slate-700 bg-gradient-to-b from-emerald-50 to-white dark:from-slate-800 dark:to-slate-900 shadow-inner">
              {['N', 'E', 'S', 'W'].map((dir, i) => (
                <span
                  key={dir}
                  className="absolute text-xs font-bold text-slate-400"
                  style={{
                    top: i === 0 ? '8px' : i === 2 ? undefined : '50%',
                    bottom: i === 2 ? '8px' : undefined,
                    left: i === 3 ? '8px' : i === 1 ? undefined : '50%',
                    right: i === 1 ? '8px' : undefined,
                    transform: (i === 0 || i === 2) ? 'translateX(-50%)' : 'translateY(-50%)'
                  }}
                >
                  {dir}
                </span>
              ))}
            </div>
            <div
              className="absolute inset-0 flex items-start justify-center transition-transform duration-300 ease-out"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              <div className="flex flex-col items-center mt-4">
                <span className="text-3xl">🕋</span>
                <div className="w-1.5 h-24 bg-gradient-to-b from-emerald-600 to-emerald-600/20 rounded-full mt-1" />
              </div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <IconCompass className="w-6 h-6 text-emerald-600" />
            </div>
          </div>

          <p className="mt-6 text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">{qibla?.toFixed(1)}&deg;</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Derajat Kiblat dari Utara ({settings.location.label})</p>

          {permission !== 'granted' && permission !== 'not-required' && (
            <button onClick={requestAccess} className="btn-primary mt-6">
              Aktifkan Sensor Kompas
            </button>
          )}
          {!supported && <p className="text-xs text-red-500 mt-3">Perangkat ini tidak mendukung sensor kompas. Gunakan derajat di atas secara manual.</p>}
        </div>
      )}
    </div>
  );
}
