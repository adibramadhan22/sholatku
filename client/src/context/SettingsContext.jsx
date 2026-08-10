import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { settingsApi } from '../api/endpoints.js';
import { useAuth } from './AuthContext.jsx';

const SettingsContext = createContext(null);

const DEFAULTS = {
  language: 'id',
  time_format: '24',
  calculation_method: 20, // Kemenag RI
  asr_madhab: 'shafii',
  notification_enabled: true,
  reminder_minutes: 10,
  adzan_sound: 'default',
  adzan_volume: 80,
  location: null // { label, latitude, longitude, source: 'gps' | 'manual' }
};

function loadLocal() {
  try {
    const raw = localStorage.getItem('sholatku-settings');
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export function SettingsProvider({ children }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState(loadLocal);

  // Hydrate from backend once a user logs in
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const { data } = await settingsApi.get();
        setSettings((prev) => ({
          ...prev,
          language: data.data.language,
          time_format: data.data.time_format,
          calculation_method: data.data.calculation_method,
          asr_madhab: data.data.asr_madhab,
          notification_enabled: !!data.data.notification_enabled,
          reminder_minutes: data.data.reminder_minutes,
          adzan_sound: data.data.adzan_sound,
          adzan_volume: data.data.adzan_volume,
          location: data.data.default_latitude
            ? {
                label: [data.data.default_district, data.data.default_city, data.data.default_province].filter(Boolean).join(', '),
                latitude: Number(data.data.default_latitude),
                longitude: Number(data.data.default_longitude),
                source: 'manual'
              }
            : prev.location
        }));
      } catch {
        // fall back to local settings silently
      }
    })();
  }, [user]);

  useEffect(() => {
    localStorage.setItem('sholatku-settings', JSON.stringify(settings));
  }, [settings]);

  const updateSettings = useCallback(async (updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));

    if (user) {
      const payload = {};
      if (updates.language !== undefined) payload.language = updates.language;
      if (updates.time_format !== undefined) payload.time_format = updates.time_format;
      if (updates.calculation_method !== undefined) payload.calculation_method = updates.calculation_method;
      if (updates.asr_madhab !== undefined) payload.asr_madhab = updates.asr_madhab;
      if (updates.notification_enabled !== undefined) payload.notification_enabled = updates.notification_enabled ? 1 : 0;
      if (updates.reminder_minutes !== undefined) payload.reminder_minutes = updates.reminder_minutes;
      if (updates.adzan_sound !== undefined) payload.adzan_sound = updates.adzan_sound;
      if (updates.adzan_volume !== undefined) payload.adzan_volume = updates.adzan_volume;
      if (updates.location) {
        payload.default_latitude = updates.location.latitude;
        payload.default_longitude = updates.location.longitude;
      }
      if (Object.keys(payload).length > 0) {
        try { await settingsApi.update(payload); } catch { /* non-blocking */ }
      }
    }
  }, [user]);

  const setLocation = useCallback((location) => updateSettings({ location }), [updateSettings]);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, setLocation }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
