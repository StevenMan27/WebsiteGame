import { LOOT_ITEMS, type HeroClassDef, type SkillDef } from './data';
import { xpForNextLevel, type HeroStats, type RogueSaveState } from './combat';

interface DungeonHudPanelProps {
  save: RogueSaveState;
  stats: HeroStats;
  clsDef: HeroClassDef;
  skills: readonly SkillDef[];
  logs: readonly string[];
  onMove: (dx: number, dy: number) => void;
  onUseSkill: (idx: number) => void;
  onUsePotion: () => void;
}

export function DungeonHudPanel({
  save,
  stats,
  clsDef,
  skills,
  logs,
  onMove,
  onUseSkill,
  onUsePotion,
}: DungeonHudPanelProps) {
  return (
    <aside className="tactile-card p-4 flex flex-col gap-3">
      <div className="text-xs font-mono flex items-center justify-between">
        <span className="font-bold text-sm font-sans">
          {clsDef.name} Lv.{save.level}
        </span>
        <span className="tabular-nums">
          XP {save.xp}/{xpForNextLevel(save.level)}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px] tabular-nums text-center">
        <div className="p-2 rounded bg-[var(--bg-subtle)] border border-[var(--border-strong)]">
          ATK <strong>{stats.atk}</strong>
        </div>
        <div className="p-2 rounded bg-[var(--bg-subtle)] border border-[var(--border-strong)]">
          DEF <strong>{stats.def}</strong>
        </div>
        <div className="p-2 rounded bg-[var(--bg-subtle)] border border-[var(--border-strong)]">
          <strong>{save.gold}g</strong>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {skills.map((sk, i) => {
          const cd = save.cooldowns[sk.id] ?? 0;
          return (
            <button
              key={sk.id}
              type="button"
              disabled={cd > 0}
              onClick={() => onUseSkill(i)}
              className="tactile-btn-flat min-h-[44px] px-2.5 py-1.5 bg-[var(--bg-subtle)] text-left text-xs touch-manipulation disabled:opacity-45"
            >
              <div className="font-bold truncate">
                [{i + 1}] {sk.name}
              </div>
              <div className="font-mono text-[10px] text-[var(--text-secondary)]">
                {cd > 0 ? `CD ${cd} giliran` : sk.desc}
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={save.potions <= 0}
        onClick={onUsePotion}
        className="tactile-btn min-h-[44px] px-4 bg-[#16A34A] text-white text-xs font-bold touch-manipulation disabled:opacity-40"
      >
        Gunakan Potion [P] ({save.potions})
      </button>

      <div className="flex items-center justify-center gap-1.5 pt-0.5">
        {(
          [
            ['←', -1, 0],
            ['↑', 0, -1],
            ['↓', 0, 1],
            ['→', 1, 0],
          ] as const
        ).map(([lbl, dx, dy]) => (
          <button
            key={lbl}
            type="button"
            onClick={() => onMove(dx, dy)}
            aria-label={`Gerak ${lbl}`}
            className="tactile-btn-flat min-w-[44px] min-h-[44px] bg-[var(--bg-surface)] font-mono font-bold text-base touch-manipulation"
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="text-[11px] font-mono space-y-0.5 text-[var(--text-secondary)]">
        {(['weapon', 'armor', 'relic'] as const).map((slot) => (
          <div key={slot} className="truncate">
            {slot.toUpperCase()}: {LOOT_ITEMS.find((l) => l.id === save.equipped[slot])?.name ?? '-'}
          </div>
        ))}
      </div>

      <div
        role="status"
        aria-live="polite"
        aria-label="Catatan pertempuran"
        className="rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5 text-[11px] font-mono space-y-1 max-h-[140px] overflow-y-auto"
      >
        {logs.map((l, i) => (
          <div key={`${i}-${l}`}>{l}</div>
        ))}
      </div>
    </aside>
  );
}
