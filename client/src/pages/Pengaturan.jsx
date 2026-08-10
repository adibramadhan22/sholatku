import { useTheme } from '../context/ThemeContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { LocationPicker } from '../components/LocationPicker.jsx';
import { IconSun, IconMoonStars } from '../components/Icons.jsx';

const METHODS = [
  { id: 20, name: 'Kementerian Agama RI (Kemenag)' },
  { id: 11, name: 'Majlis Ugama Islam Singapura' },
  { id: 3, name: 'Muslim World League' },
  { id: 2, name: 'Islamic Society of North America (ISNA)' },
  { id: 4, name: 'Umm Al-Qura University, Makkah' },
  { id: 5, name: 'Egyptian General Authority of Survey' },
  { id: 1, name: 'University of Islamic Sciences, Karachi' },
  { id: 9, name: 'Kuwait' },
  { id: 10, name: 'Qatar' },
  { id: 13, name: 'Diyanet İşleri Başkanlığı, Turkey' }
];

const ADZAN_SOUNDS = [
  { id: 'default', name: 'Adzan Standar' },
  { id: 'makkah', name: 'Adzan Makkah' },
  { id: 'madinah', name: 'Adzan Madinah' },
  { id: 'beep', name: 'Nada Pengingat Singkat' }
];

function Section({ title, children }) {
  return (
    <div className="card space-y-4">
      <h2 className="font-bold">{title}</h2>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`w-12 h-7 rounded-full transition-colors relative shrink-0 ${checked ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'}`}
    >
      <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );
}

export default function Pengaturan() {
  const { theme, setTheme } = useTheme();
  const { settings, updateSettings } = useSettings();

  if (!settings) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Pengaturan</h1>

      <Section title="Tampilan">
        <div className="flex items-center justify-between">
          <span className="text-sm">Tema Aplikasi</span>
          <div className="flex gap-2">
            <button onClick={() => setTheme('light')} className={`p-2 rounded-lg border ${theme === 'light' ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-200 dark:border-slate-700'}`}><IconSun className="w-4 h-4" /></button>
            <button onClick={() => setTheme('dark')} className={`p-2 rounded-lg border ${theme === 'dark' ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-200 dark:border-slate-700'}`}><IconMoonStars className="w-4 h-4" /></button>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">Bahasa</span>
          <select className="input-field !w-auto" value={settings.language} onChange={(e) => updateSettings({ language: e.target.value })}>
            <option value="id">Bahasa Indonesia</option>
            <option value="en">English</option>
          </select>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">Format Waktu</span>
          <select className="input-field !w-auto" value={settings.time_format} onChange={(e) => updateSettings({ time_format: e.target.value })}>
            <option value="24">24 Jam</option>
            <option value="12">12 Jam (AM/PM)</option>
          </select>
        </div>
      </Section>

      <Section title="Lokasi & Perhitungan Jadwal">
        <div className="flex items-center justify-between">
          <span className="text-sm">Lokasi Default</span>
          <LocationPicker compact />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm shrink-0">Metode Perhitungan</span>
          <select
            className="input-field !w-auto max-w-[60%]"
            value={settings.calculation_method}
            onChange={(e) => updateSettings({ calculation_method: Number(e.target.value) })}
          >
            {METHODS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">Mazhab Ashar</span>
          <select className="input-field !w-auto" value={settings.asr_madhab} onChange={(e) => updateSettings({ asr_madhab: e.target.value })}>
            <option value="shafii">Syafi'i (Standar)</option>
            <option value="hanafi">Hanafi</option>
          </select>
        </div>
      </Section>

      <Section title="Notifikasi Adzan">
        <div className="flex items-center justify-between">
          <span className="text-sm">Aktifkan Notifikasi</span>
          <Toggle checked={!!settings.notification_enabled} onChange={(v) => updateSettings({ notification_enabled: v })} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">Pengingat Sebelum Waktu Sholat</span>
          <select className="input-field !w-auto" value={settings.reminder_minutes} onChange={(e) => updateSettings({ reminder_minutes: Number(e.target.value) })}>
            {[5, 10, 15, 20, 30].map((m) => <option key={m} value={m}>{m} menit</option>)}
          </select>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">Suara Adzan</span>
          <select className="input-field !w-auto" value={settings.adzan_sound} onChange={(e) => updateSettings({ adzan_sound: e.target.value })}>
            {ADZAN_SOUNDS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm">Volume Adzan</span>
            <span className="text-sm text-slate-400">{settings.adzan_volume}%</span>
          </div>
          <input
            type="range" min="0" max="100" value={settings.adzan_volume}
            onChange={(e) => updateSettings({ adzan_volume: Number(e.target.value) })}
            className="w-full accent-emerald-600"
          />
        </div>
      </Section>
    </div>
  );
}
