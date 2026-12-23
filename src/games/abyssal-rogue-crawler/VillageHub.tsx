import { HERO_CLASSES, META_UPGRADES, type HeroClassId, type MetaUpgradeDef } from './data';
import { getMetaUpgradeCost, type RogueSaveState } from './combat';

interface VillageHubProps {
  save: RogueSaveState;
  onSelectClass: (id: HeroClassId) => void;
  onBuyMeta: (def: MetaUpgradeDef) => void;
  onEnterDungeon: () => void;
}

export function VillageHub({ save, onSelectClass, onBuyMeta, onEnterDungeon }: VillageHubProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <section className="tactile-card p-5 flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-bold">Desa Abyss - Pilih Kelas</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Soul Shards tersimpan permanen walau gugur. Lantai tertinggi: <strong className="font-mono">{save.bestFloor}</strong> · Clear: <strong className="font-mono">{save.clears}</strong>
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          {HERO_CLASSES.map((cls) => {
            const active = save.selectedClass === cls.id;
            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => onSelectClass(cls.id)}
                aria-pressed={active}
                className={`tactile-btn-flat min-h-[44px] p-3.5 text-left flex items-center justify-between gap-3 touch-manipulation ${
                  active ? 'bg-[var(--accent-soft)] border-[var(--accent)]' : 'bg-[var(--bg-subtle)]'
                }`}
              >
                <div>
                  <div className="text-sm font-bold flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full border border-[var(--border-strong)]" style={{ backgroundColor: cls.color }} />
                    <span>{cls.name}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{cls.desc}</p>
                  <p className="font-mono text-[11px] font-semibold mt-1 tabular-nums">
                    HP {cls.baseHp} · ATK {cls.baseAtk} · DEF {cls.baseDef} · CRIT {Math.round(cls.baseCrit * 100)}%
                  </p>
                </div>
                {active && (
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--accent)] text-[var(--accent-ink)] shrink-0">
                    DIPILIH
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onEnterDungeon}
          className="tactile-btn min-h-[44px] px-5 bg-[var(--accent)] text-[var(--accent-ink)] font-bold text-sm touch-manipulation"
        >
          Masuk Lantai 1 (50 Lantai + Abyss+)
        </button>
      </section>

      <section className="tactile-card p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold">Meta-Upgrade Permanen</h2>
            <p className="text-xs text-[var(--text-secondary)]">Belanjakan Soul Shards untuk memperkuat setiap ekspedisi.</p>
          </div>
          <span
            role="status"
            aria-live="polite"
            className="font-mono text-sm font-bold px-3 py-1 rounded-[8px] border border-[var(--border-strong)] bg-[#F3E8FF] text-[#6B21A8] tabular-nums shrink-0"
          >
            {save.soulShards} Shards
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {META_UPGRADES.map((up) => {
            const lvl = save.metaLevels[up.id];
            const maxed = lvl >= up.maxLevel;
            const cost = getMetaUpgradeCost(up, lvl);
            const canBuy = !maxed && save.soulShards >= cost;
            return (
              <div
                key={up.id}
                className="rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold">
                    {up.name} <span className="font-mono text-xs text-[var(--text-secondary)]">Lv.{lvl}/{up.maxLevel}</span>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">{up.desc}</div>
                </div>
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onBuyMeta(up)}
                  className="tactile-btn-flat min-h-[44px] px-3 text-xs font-mono font-bold bg-[var(--accent)] text-[var(--accent-ink)] touch-manipulation disabled:opacity-40 whitespace-nowrap"
                >
                  {maxed ? 'MAX' : `${cost} Shards`}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
