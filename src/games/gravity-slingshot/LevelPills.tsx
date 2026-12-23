import { SLINGSHOT_LEVELS } from './levels';

interface LevelPillsProps {
  readonly levelIdx: number;
  readonly starsMap: Record<string, number>;
  readonly reducedMotion: boolean;
  readonly onSelect: (idx: number) => void;
}

export default function LevelPills({ levelIdx, starsMap, onSelect }: LevelPillsProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {SLINGSHOT_LEVELS.map((lv, idx) => {
        const earned = starsMap[String(lv.id)] ?? 0;
        const active = idx === levelIdx;
        return (
          <button
            key={lv.id}
            type="button"
            onClick={() => onSelect(idx)}
            aria-pressed={active}
            aria-label={`Level ${lv.id}${active ? ', aktif' : ''}${earned > 0 ? `, ${earned} bintang` : ''}`}
            className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-lg border px-2.5 py-1 font-mono text-xs font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] ${
              active
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : earned > 0
                  ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            {lv.id}
            {earned > 0 ? <span aria-hidden="true">*</span> : null}
          </button>
        );
      })}
    </div>
  );
}
