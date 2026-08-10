import { useEffect, useRef } from 'react';
import { useSettings } from '../context/SettingsContext.jsx';
import { usePrayerTimes } from './usePrayerTimes.js';
import { PRAYER_LABELS, PRAYER_ORDER } from '../utils/time.js';

// Synthesized beep tone used as a stand-in adzan/reminder sound.
// Replace with real audio files in /public/audio/{adzan_sound}.mp3 and swap this for an <audio> element if desired.
function playTone(volumePercent, durationMs = 1200) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.value = Math.max(0, Math.min(1, volumePercent / 100)) * 0.3;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => { osc.stop(); ctx.close(); }, durationMs);
  } catch {
    // Web Audio unsupported/blocked - silently ignore
  }
}

function notify(title, body) {
  if (typeof Notification === 'undefined') return;
  if (Notification.permission === 'granted') {
    new Notification(title, { body, icon: '🕌' });
  }
}

export function useAdzanScheduler() {
  const { settings } = useSettings();
  const { data: timings } = usePrayerTimes();
  const firedRef = useRef(new Set());

  useEffect(() => {
    if (settings?.notification_enabled && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [settings?.notification_enabled]);

  useEffect(() => {
    if (!settings?.notification_enabled || !timings) return;

    const interval = setInterval(() => {
      const now = new Date();
      const todayStr = now.toISOString().slice(0, 10);

      for (const key of PRAYER_ORDER) {
        if (key === 'sunrise') continue;
        const timeStr = timings[key];
        if (!timeStr) continue;
        const [h, m] = timeStr.split(':').map(Number);
        const prayerDate = new Date(`${todayStr}T00:00:00`);
        prayerDate.setHours(h, m, 0, 0);

        const reminderDate = new Date(prayerDate.getTime() - settings.reminder_minutes * 60 * 1000);
        const reminderKey = `${todayStr}-${key}-reminder`;
        const adzanKey = `${todayStr}-${key}-adzan`;

        if (!firedRef.current.has(reminderKey) && now >= reminderDate && now < prayerDate) {
          firedRef.current.add(reminderKey);
          notify('SholatKu', `${settings.reminder_minutes} menit lagi menuju waktu ${PRAYER_LABELS[key]}`);
        }

        if (!firedRef.current.has(adzanKey) && now >= prayerDate && now.getTime() - prayerDate.getTime() < 60000) {
          firedRef.current.add(adzanKey);
          notify('Waktu Sholat Tiba', `Saatnya melaksanakan sholat ${PRAYER_LABELS[key]}`);
          playTone(settings.adzan_volume);
        }
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [settings, timings]);
}
