import { TARGET_PRIORITIES, TOWERS, getTowerDef, type TargetPriority, type TowerTypeId } from './towers';
import type { PlacedTower, TdSimState } from './tdEngine';

interface TdSidebarProps {
  sim: TdSimState;
  buildType: TowerTypeId;
  onSelectBuild: (id: TowerTypeId) => void;
  speed: 1 | 2;
  onToggleSpeed: () => void;
  autoWave: boolean;
  onToggleAuto: () => void;
  onLaunchWave: () => void;
  onMeteor: () => void;
  onOverclock: () => void;
  selectedTower: PlacedTower | undefined;
  onPriorityChange: (priority: TargetPriority) => void;
  onUpgrade: () => void;
  onSell: () => void;
}

function getUpgradeCost(tower: PlacedTower): number | null {
  if (tower.tier >= 2) return null;
  const def = getTowerDef(tower.type);
  const nextTier = tower.tier === 0 ? 1 : 2;
  return def.tiers[nextTier].cost;
}

export function TdSidebar({
  sim,
  buildType,
  onSelectBuild,
  speed,
  onToggleSpeed,
  autoWave,
  onToggleAuto,
  onLaunchWave,
  onMeteor,
  onOverclock,
  selectedTower,
  onPriorityChange,
  onUpgrade,
  onSell,
}: TdSidebarProps) {
  const upgradeCost = selectedTower ? getUpgradeCost(selectedTower) : null;

  return (
    <aside className="tactile-card p-3.5 flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          disabled={sim.waveActive || sim.gameOver}
          onClick={onLaunchWave}
          className="tactile-btn min-h-[44px] touch-manipulation col-span-2 bg-[#166534] text-white text-xs font-bold disabled:opacity-45"
        >
          {sim.waveActive ? `Wave ${sim.save.wave} Jalan...` : `Mulai Wave ${sim.save.wave}`}
        </button>
        <button
          type="button"
          onClick={onToggleSpeed}
          aria-pressed={speed === 2}
          aria-label={`Kecepatan permainan ${speed}×`}
          className="tactile-btn-flat min-h-[44px] min-w-[44px] touch-manipulation font-mono text-xs font-bold bg-[var(--bg-subtle)]"
        >
          {speed}×
        </button>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={onToggleAuto}
          aria-pressed={autoWave}
          className={`tactile-btn-flat min-h-[44px] touch-manipulation text-[11px] font-bold ${autoWave ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]' : 'bg-[var(--bg-subtle)]'}`}
        >
          Auto: {autoWave ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          disabled={sim.meteorCd > 0}
          onClick={onMeteor}
          className="tactile-btn-flat min-h-[44px] touch-manipulation text-[11px] font-bold bg-[#FEE2E2] text-[#7F1D1D] disabled:opacity-45"
        >
          {sim.meteorCd > 0 ? `Met ${Math.ceil(sim.meteorCd)}s` : 'Meteor'}
        </button>
        <button
          type="button"
          disabled={sim.overclockCd > 0}
          onClick={onOverclock}
          className="tactile-btn-flat min-h-[44px] touch-manipulation text-[11px] font-bold bg-[#DBEAFE] text-[#1D4ED8] disabled:opacity-45"
        >
          {sim.overclockCd > 0 ? `OC ${Math.ceil(sim.overclockCd)}s` : 'Overclock'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {TOWERS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelectBuild(t.id)}
            aria-pressed={buildType === t.id}
            className={`tactile-btn-flat min-h-[44px] touch-manipulation p-2 text-left text-xs ${buildType === t.id ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] border-[var(--accent)]' : 'bg-[var(--bg-subtle)]'}`}
          >
            <div className="font-bold flex items-center justify-between"><span>{t.name}</span><span className="font-mono text-[10px]">{t.tiers[0].cost}g</span></div>
            <div className="text-[10px] text-[var(--text-secondary)] truncate">{t.desc}</div>
          </button>
        ))}
      </div>

      {selectedTower && (
        <div className="rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5 flex flex-col gap-2 text-xs">
          <div className="font-bold flex justify-between"><span>{getTowerDef(selectedTower.type).name} Tier {selectedTower.tier + 1}/3</span></div>
          <div className="grid grid-cols-4 gap-1">
            {TARGET_PRIORITIES.map((pr) => (
              <button
                key={pr.id}
                type="button"
                onClick={() => onPriorityChange(pr.id)}
                aria-pressed={selectedTower.priority === pr.id}
                className={`tactile-btn-flat min-h-[44px] touch-manipulation rounded border border-[var(--border-strong)] text-[10px] font-bold ${selectedTower.priority === pr.id ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg-surface)]'}`}
              >
                {pr.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={upgradeCost === null}
              onClick={onUpgrade}
              className="tactile-btn-flat min-h-[44px] touch-manipulation bg-[var(--accent)] text-[var(--accent-ink)] font-bold disabled:opacity-40"
            >
              {upgradeCost === null ? 'MAX' : `Upgrade (${upgradeCost}g)`}
            </button>
            <button
              type="button"
              onClick={onSell}
              className="tactile-btn-flat min-h-[44px] touch-manipulation bg-[#FEE2E2] text-[#7F1D1D] font-bold"
            >
              Jual
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
