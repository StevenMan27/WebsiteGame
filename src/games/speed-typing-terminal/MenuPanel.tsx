import { DURATIONS, LANGS } from './logic';
import type { Duration, Lang } from './logic';

const chip = (on: boolean): string =>
  `min-h-[44px] min-w-[44px] touch-manipulation rounded-xl border px-4 py-2 font-mono text-sm font-semibold tabular-nums shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none active:scale-[0.97] ${
    on
      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
      : 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]'
  }`;

interface Props {
  lang: Lang;
  duration: Duration;
  best: number;
  onLang: (lang: Lang) => void;
  onDuration: (duration: Duration) => void;
  onBegin: () => void;
}

export function MenuPanel({ lang, duration, best, onLang, onDuration, onBegin }: Props) {
  return (
    <section className="space-y-5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-md)]">
      <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">Siapkan terminal</h2>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">Bahasa</p>
        <div className="flex flex-wrap gap-2.5">
          {LANGS.map((l) => (
            <button key={l.id} type="button" aria-pressed={lang === l.id} onClick={() => onLang(l.id)} className={chip(lang === l.id)}>
              {l.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">Durasi</p>
        <div className="flex flex-wrap gap-2.5">
          {DURATIONS.map((d) => (
            <button key={d} type="button" aria-pressed={duration === d} onClick={() => onDuration(d)} className={chip(duration === d)}>
              {d}s
            </button>
          ))}
        </div>
      </div>
      <p className="font-mono text-sm tabular-nums text-[var(--text-secondary)]">
        Best WPM: <strong className="text-[var(--text-primary)]">{best.toFixed(1)}</strong>
      </p>
      <button
        type="button"
        onClick={onBegin}
        className="min-h-[44px] min-w-[44px] touch-manipulation rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-px [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-md)]"
      >
        Mulai Mengetik
      </button>
    </section>
  );
}
