import { useEffect, useState, useCallback } from 'react';
import { prayerApi } from '../api/endpoints.js';
import { useSettings } from '../context/SettingsContext.jsx';

export function usePrayerTimes(date) {
  const { settings } = useSettings();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const location = settings?.location;

  const fetchData = useCallback(async () => {
    if (!location) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const { data: res } = await prayerApi.today({
        lat: location.latitude,
        lng: location.longitude,
        method: settings.calculation_method,
        madhab: settings.asr_madhab,
        date
      });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat jadwal sholat');
    } finally {
      setLoading(false);
    }
  }, [location, settings?.calculation_method, settings?.asr_madhab, date]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return { data, loading, error, refetch: fetchData, location };
}
