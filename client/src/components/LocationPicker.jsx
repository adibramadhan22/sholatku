import { useEffect, useState } from 'react';
import { IconMapPin, IconX } from './Icons.jsx';
import { wilayahApi } from '../api/external.js';
import { prayerApi } from '../api/endpoints.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { useGeolocation } from '../hooks/useGeolocation.js';
import { useToast } from '../context/ToastContext.jsx';

export function LocationPicker({ compact = false }) {
  const { settings, setLocation } = useSettings();
  const { status, coords, request } = useGeolocation();
  const toast = useToast();

  const [open, setOpen] = useState(false);
  const [provinces, setProvinces] = useState([]);
  const [regencies, setRegencies] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [selected, setSelected] = useState({ province: '', regency: '', district: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && provinces.length === 0) {
      wilayahApi.provinces().then(setProvinces).catch(() => toast.error('Gagal memuat daftar provinsi'));
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (status === 'success' && coords) {
      setLocation({ label: 'Lokasi GPS Anda', latitude: coords.latitude, longitude: coords.longitude, source: 'gps' });
      toast.success('Lokasi GPS berhasil digunakan');
      setOpen(false);
    } else if (status === 'denied') {
      toast.error('Izin lokasi ditolak. Silakan pilih lokasi secara manual.');
      setOpen(true);
    } else if (status === 'error') {
      toast.error('Gagal mendapatkan lokasi GPS');
    }
  }, [status, coords]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleProvinceChange = async (e) => {
    const id = e.target.value;
    const name = provinces.find((p) => p.id === id)?.name || '';
    setSelected({ province: id, provinceName: name, regency: '', district: '' });
    setDistricts([]);
    if (id) {
      const data = await wilayahApi.regencies(id);
      setRegencies(data);
    } else {
      setRegencies([]);
    }
  };

  const handleRegencyChange = async (e) => {
    const id = e.target.value;
    const name = regencies.find((r) => r.id === id)?.name || '';
    setSelected((s) => ({ ...s, regency: id, regencyName: name, district: '' }));
    if (id) {
      const data = await wilayahApi.districts(id);
      setDistricts(data);
    } else {
      setDistricts([]);
    }
  };

  const handleDistrictChange = (e) => {
    const id = e.target.value;
    const name = districts.find((d) => d.id === id)?.name || '';
    setSelected((s) => ({ ...s, district: id, districtName: name }));
  };

  const handleSubmit = async () => {
    if (!selected.province || !selected.regency) {
      toast.error('Pilih minimal provinsi dan kota/kabupaten');
      return;
    }
    setSubmitting(true);
    const addressParts = [selected.districtName, selected.regencyName, selected.provinceName, 'Indonesia'].filter(Boolean);
    const address = addressParts.join(', ');

    try {
      const { data } = await prayerApi.byAddress({ address, method: settings.calculation_method, madhab: settings.asr_madhab });
      await setLocation({
        label: [selected.districtName, selected.regencyName, selected.provinceName].filter(Boolean).join(', '),
        latitude: data.data.latitude,
        longitude: data.data.longitude,
        source: 'manual'
      });
      toast.success('Lokasi berhasil disimpan');
      setOpen(false);
    } catch {
      toast.error('Gagal menemukan koordinat untuk lokasi tersebut');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium hover:underline ${compact ? 'text-xs' : 'text-sm'}`}
      >
        <IconMapPin className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
        {settings?.location?.label || 'Pilih lokasi'}
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40" onClick={() => setOpen(false)}>
          <div className="card !p-6 w-full max-w-md animate-fadeIn" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">Pilih Lokasi</h3>
              <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <IconX className="w-5 h-5" />
              </button>
            </div>

            <button onClick={request} disabled={status === 'loading'} className="btn-primary w-full mb-4">
              <IconMapPin className="w-4 h-4" />
              {status === 'loading' ? 'Mendeteksi lokasi...' : 'Gunakan Lokasi GPS Saya'}
            </button>

            <div className="relative flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
              <span className="text-xs text-slate-400">atau pilih manual</span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
            </div>

            <div className="space-y-3">
              <select className="input-field" value={selected.province} onChange={handleProvinceChange}>
                <option value="">Pilih Provinsi</option>
                {provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <select className="input-field" value={selected.regency} onChange={handleRegencyChange} disabled={!selected.province}>
                <option value="">Pilih Kota/Kabupaten</option>
                {regencies.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <select className="input-field" value={selected.district} onChange={handleDistrictChange} disabled={!selected.regency}>
                <option value="">Pilih Kecamatan (opsional)</option>
                {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <button onClick={handleSubmit} disabled={submitting} className="btn-secondary w-full">
                {submitting ? 'Menyimpan...' : 'Gunakan Lokasi Ini'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
