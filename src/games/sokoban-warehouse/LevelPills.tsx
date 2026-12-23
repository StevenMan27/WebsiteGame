import { SOKOBAN_LEVELS } from './levels';

interface LevelPillsProps {
  readonly bestMovesMap: Record<string, number>;
  readonly levelIdx: number;
  readonly onSelect: (idx: number) => void;
}

export default function LevelPills({ bestMovesMap, levelIdx, onSelect }: LevelPillsProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {SOKOBAN_LEVELS.map((lv, idx) => {
        const best = bestMovesMap[String(lv.id)];
        const cleared = best !== undefined;
        const active = idx === levelIdx;
        return (
          <button
            key={lv.id}
            type="button"
            onClick={() => onSelect(idx)}
            aria-pressed={active}
            aria-label={`Level ${lv.id} ${lv.name}${cleared ? ', selesai' : ''}${active ? ', aktif' : ''}`}
            className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-lg border px-2 font-mono text-xs font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
              active
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : cleared
                  ? 'border-[#047857]/40 bg-[#047857] text-white'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {lv.id}
          </button>
        );
      })}
    </div>
  );
}
