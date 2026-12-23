import { useState } from 'react';
import { formatCompactNumber } from '../../../engine/mathUtils';
import {
  ACHIEVEMENTS,
  ERAS,
  MACHINES,
  RESEARCH,
  RESOURCES,
  type MachineDef,
  type ResourceId,
} from '../data';
import {
  canAfford,
  getMachineCost,
  getMaxAffordable,
  type EconomySnapshot,
  type FactoryState,
} from '../engine';

export type FactoryTab = 'machines' | 'research' | 'achievements' | 'prestige';

interface FactoryTabsProps {
  state: FactoryState;
  econ: EconomySnapshot;
  onBuyMachine: (def: MachineDef, qty: number) => void;
  onBuyResearch: (id: string) => void;
  onPrestige: () => void;
}

const RES_NAME: Record<ResourceId, string> = RESOURCES.reduce((acc, r) => {
  acc[r.id] = r.name;
  return acc;
}, {} as Record<ResourceId, string>);

function formatCost(cost: Partial<Record<ResourceId, number>>): string {
  return Object.entries(cost)
    .filter((pair): pair is [ResourceId, number] => pair[1] !== undefined && pair[1] > 0)
    .map(([id, amt]) => `${formatCompactNumber(amt, 1)} ${RES_NAME[id]}`)
    .join(' · ');
}

export function FactoryTabs({
  state,
  econ,
  onBuyMachine,
  onBuyResearch,
  onPrestige,
}: FactoryTabsProps) {
  const [tab, setTab] = useState<FactoryTab>('machines');
  const [buyMode, setBuyMode] = useState<'1' | '10' | 'max'>('1');
  const [confirmPrestige, setConfirmPrestige] = useState(false);

  const ownedTech = new Set(state.research);
  const ownedAch = new Set(state.achievements);

  const tabs: { id: FactoryTab; label: string }[] = [
    { id: 'machines', label: `Pabrik (${MACHINES.filter((m) => m.era <= state.era).length})` },
    { id: 'research', label: `Riset (${state.research.length}/${RESEARCH.length})` },
    { id: 'achievements', label: `Trofi (${state.achievements.length}/${ACHIEVEMENTS.length})` },
    { id: 'prestige', label: `Prestige (${state.darkMatter} DM)` },
  ];

  return (
    <section className="tactile-card p-4 flex flex-col gap-3">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="Menu Pabrik Orbital">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => { setTab(item.id); setConfirmPrestige(false); }}
              className={`tactile-btn-flat min-h-[44px] touch-manipulation px-3 text-xs font-bold whitespace-nowrap transition-colors duration-150 ease-[var(--ease-out-expo)] ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'machines' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Mesin terbuka mengikuti Era ({state.era}/5).
            </span>
            <div className="flex items-center gap-1" role="group" aria-label="Jumlah pembelian mesin">
              {(['1', '10', 'max'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={buyMode === m}
                  onClick={() => setBuyMode(m)}
                  className={`tactile-btn-flat min-h-[44px] min-w-[44px] touch-manipulation px-2.5 text-xs font-mono font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] ${
                    buyMode === m
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]'
                      : 'bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  {m === 'max' ? 'MAX' : `×${m}`}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
            {MACHINES.filter((m) => m.era <= Math.min(5, state.era + 1)).map((m) => {
              const owned = state.machines[m.id] ?? 0;
              const locked = m.era > state.era;
              const qty = buyMode === 'max'
                ? Math.max(1, getMaxAffordable(state.resources, m, owned))
                : Number(buyMode);
              const cost = getMachineCost(m, owned, qty);
              const affordable = !locked && canAfford(state.resources, cost);

              return (
                <div
                  key={m.id}
                  className={`rounded-[10px] border border-[var(--border-strong)] p-3 flex flex-col gap-2 ${
                    locked ? 'bg-[var(--bg-subtle)] opacity-60' : 'bg-[var(--bg-surface)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate">{m.name}</div>
                      <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                        Era {m.era} · {m.summary} · {m.powerDelta >= 0 ? `+${m.powerDelta} MW` : `${m.powerDelta} MW`}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] tabular-nums shrink-0">
                      {owned}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[var(--text-secondary)] truncate tabular-nums">
                      {locked ? `Buka Era ${m.era} (${ERAS[m.era - 1]?.name ?? ''})` : formatCost(cost)}
                    </span>
                    <button
                      type="button"
                      disabled={!affordable}
                      onClick={() => onBuyMachine(m, qty)}
                      className="tactile-btn-flat min-h-[44px] touch-manipulation px-3 text-xs font-bold bg-[var(--accent)] text-[var(--accent-ink)] disabled:opacity-40 whitespace-nowrap transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
                    >
                      Beli ×{qty}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'research' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[480px] overflow-y-auto pr-1">
          {RESEARCH.filter((r) => r.era <= state.era).map((r) => {
            const done = ownedTech.has(r.id);
            const affordable = !done && canAfford(state.resources, r.cost);
            return (
              <div
                key={r.id}
                className={`rounded-[10px] border border-[var(--border-strong)] p-3 flex items-center justify-between gap-2 ${
                  done ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[var(--bg-surface)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">{r.name}</div>
                  <div className="text-xs opacity-80">{r.desc}</div>
                  {!done && (
                    <div className="font-mono text-[11px] text-[var(--text-secondary)] mt-0.5 tabular-nums">
                      {formatCost(r.cost)}
                    </div>
                  )}
                </div>
                {done ? (
                  <span className="font-mono text-xs font-bold px-2 py-1 rounded border border-[#15803D] shrink-0">OK</span>
                ) : (
                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={() => onBuyResearch(r.id)}
                    className="tactile-btn-flat min-h-[44px] touch-manipulation px-3 text-xs font-bold bg-[var(--accent)] text-[var(--accent-ink)] disabled:opacity-40 whitespace-nowrap transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
                  >
                    Riset
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'achievements' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[480px] overflow-y-auto pr-1">
          {ACHIEVEMENTS.map((a) => {
            const done = ownedAch.has(a.id);
            return (
              <div
                key={a.id}
                className={`rounded-[8px] border border-[var(--border-strong)] p-2.5 text-xs ${
                  done ? 'bg-[#FEF9C3] text-[#713F12]' : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] opacity-70'
                }`}
              >
                <div className="font-bold truncate">{a.name}</div>
                <div className="text-[11px] leading-tight mt-0.5">{a.desc}</div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'prestige' && (
        <div className="rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-5 flex flex-col gap-3 items-center text-center">
          <h3 className="text-lg font-bold">Prestige Quantum Reset</h3>
          <p className="text-sm text-[var(--text-secondary)] max-w-[460px]">
            Reset mesin, resource, dan riset saat ini untuk mengklaim <strong>Dark Matter</strong> sebagai pengali permanen <span className="font-mono">+25%</span> per Dark Matter pada seluruh produksi.
          </p>
          <div className="grid grid-cols-3 gap-2.5 w-full max-w-[420px] font-mono text-xs tabular-nums">
            <div className="p-2.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)]">
              <div className="text-[var(--text-secondary)]">DM DIMILIKI</div>
              <div className="text-lg font-bold">{state.darkMatter}</div>
            </div>
            <div className="p-2.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)]">
              <div className="text-[var(--text-secondary)]">PENGALI</div>
              <div className="text-lg font-bold">{econ.darkMatterMult.toFixed(2)}×</div>
            </div>
            <div className="p-2.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)]">
              <div className="text-[var(--text-secondary)]">KLAIM BARU</div>
              <div className="text-lg font-bold text-[var(--accent)]">+{econ.pendingDarkMatter}</div>
            </div>
          </div>
          {confirmPrestige ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { setConfirmPrestige(false); onPrestige(); }}
                className="tactile-btn min-h-[44px] touch-manipulation px-4 bg-[#7C3AED] text-white text-xs font-bold transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#6D28D9]"
              >
                Konfirmasi Reset (+{econ.pendingDarkMatter} DM)
              </button>
              <button
                type="button"
                onClick={() => setConfirmPrestige(false)}
                className="tactile-btn-flat min-h-[44px] touch-manipulation px-4 bg-[var(--bg-surface)] text-xs font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={econ.pendingDarkMatter <= 0}
              onClick={() => setConfirmPrestige(true)}
              className="tactile-btn min-h-[44px] touch-manipulation px-5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold disabled:opacity-40 transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
            >
              Quantum Reset
            </button>
          )}
        </div>
      )}
    </section>
  );
}
