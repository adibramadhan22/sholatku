import { useState } from 'react';

const TARGETS = [33, 99, 100, 1000];

export function TasbihCounter() {
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(33);

  const increment = () => setCount((c) => c + 1);
  const reset = () => setCount(0);

  const progress = Math.min(100, (count / target) * 100);

  return (
    <div className="card !p-8 text-center select-none">
      <h2 className="font-bold text-lg mb-1">Tasbih Digital</h2>
      <p className="text-xs text-slate-400 mb-6">Ketuk lingkaran untuk menghitung dzikir</p>

      <div className="flex justify-center gap-2 mb-6">
        {TARGETS.map((t) => (
          <button
            key={t}
            onClick={() => setTarget(t)}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
              target === t ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <button
        onClick={increment}
        className="relative w-48 h-48 mx-auto rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-glass flex items-center justify-center active:scale-95 transition-transform"
        style={{
          backgroundImage: `conic-gradient(rgb(16 185 129) ${progress}%, rgba(16,185,129,0.15) ${progress}%)`
        }}
      >
        <div className="w-40 h-40 rounded-full bg-white dark:bg-slate-900 flex flex-col items-center justify-center shadow-inner">
          <span className="text-4xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">{count}</span>
          <span className="text-xs text-slate-400 mt-1">/ {target}</span>
        </div>
      </button>

      <button onClick={reset} className="btn-secondary mt-6 !px-6">Reset Hitungan</button>
    </div>
  );
}
