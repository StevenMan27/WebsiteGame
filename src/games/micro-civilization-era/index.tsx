import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameShell } from '../../app/components/GameShell';
import type { SaveSlotBridge } from '../../app/components/SaveSlotModal';
import { estimateSaveBytes, exportSaveCode, importSaveCode } from '../../engine/saveManager';
import { useSound } from '../../engine/useSound';
import { readStorageJson, removeStorageKey, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import { meta } from './meta';
import { ALL_BUILDINGS, CIV_ERAS, CIV_RESOURCES, type CivResId } from './data';
import {
  SAVE_SCHEMA_VERSION, canAffordCiv, computeCivRates, createInitialCivState,
  deductCivCost, getBuildingDef, stepCivTick, tileIndex, unlockTech, validateCivSave,
  type CivSaveState,
} from './simEngine';
import { MapGridCanvas } from './MapGridCanvas';
import { TechTreeModal } from './TechTreeModal';

const SAVE_KEY = 'save_micro-civilization-era';
type SpeedMode = 0 | 1 | 2 | 5;

function formatCostShort(cost: Partial<Record<CivResId, number>>): string {
  return CIV_RESOURCES.filter((r) => (cost[r.id] ?? 0) > 0)
    .map((r) => `${cost[r.id]} ${r.name}`).join(', ');
}

export default function MicroCivilizationEra() {
  const sound = useSound();
  const [state, setState] = useState<CivSaveState>(() =>
    readStorageJson<CivSaveState | null>(SAVE_KEY, null, validateCivSave) ?? createInitialCivState(),
  );
  const [speed, setSpeed] = useState<SpeedMode>(1);
  const [selectedBld, setSelectedBld] = useState<string>('farm');
  const [techOpen, setTechOpen] = useState(false);
  const [notice, setNotice] = useState<string>('Pilih bangunan lalu ketuk petak 14×14 untuk membangun.');
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(() => Date.now());
  const stateRef = useRef(state);
  stateRef.current = state;

  const persist = useCallback((next: CivSaveState) => {
    setState(next);
    writeStorageJson(SAVE_KEY, next);
    setLastSavedAt(Date.now());
  }, []);

  useEffect(() => {
    if (speed === 0) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      const res = stepCivTick(stateRef.current, 0.5 * speed);
      setState(res.next);
      if (res.event) {
        setNotice(`Event: ${res.event.title} - ${res.event.desc}`);
        sound.click();
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [sound, speed]);

  // Auto-save every 15 seconds.
  useEffect(() => {
    const id = window.setInterval(() => {
      writeStorageJson(SAVE_KEY, stateRef.current);
      setLastSavedAt(Date.now());
    }, 15_000);
    return () => {
      window.clearInterval(id);
      writeStorageJson(SAVE_KEY, stateRef.current);
    };
  }, []);

  const ratesInfo = useMemo(() => computeCivRates(state), [state]);
  const activeEra = CIV_ERAS[state.era - 1] ?? CIV_ERAS[0];

  const handleTileClick = useCallback((x: number, y: number) => {
    const cur = stateRef.current;
    const idx = tileIndex(x, y);
    if (cur.buildings[idx]) {
      const existing = getBuildingDef(cur.buildings[idx] ?? null);
      setNotice(`Petak (${x + 1},${y + 1}): ${existing?.name ?? 'Bangunan'}.`);
      return;
    }
    const biome = cur.biomes[idx];
    if (biome === 'river' || biome === 'mountain') {
      setNotice('Sungai & Gunung tidak bisa dibangun langsung - bangun di sebelahnya untuk bonus!');
      sound.error();
      return;
    }
    const def = getBuildingDef(selectedBld);
    if (!def || def.era > cur.era) {
      setNotice('Bangunan terkunci! Buka Era baru di Pohon Teknologi.');
      sound.error();
      return;
    }
    if (!canAffordCiv(cur.resources, def.cost)) {
      setNotice(`Resource kurang untuk ${def.name} (${formatCostShort(def.cost)}).`);
      sound.error();
      return;
    }
    const buildings = [...cur.buildings];
    buildings[idx] = def.id;
    const won = cur.won || def.id === 'colony_ship';
    const next: CivSaveState = { ...cur, won, buildings, resources: deductCivCost(cur.resources, def.cost) };
    persist(next);
    if (def.id === 'colony_ship' && !cur.won) {
      setNotice('VICTORY! Kapal Koloni Antarbintang berhasil dibangun!');
      sound.milestone();
      updateBestScore(meta.slug, 8, { mode: 'higher', label: 'Era 8 (Selesai)' });
    } else {
      setNotice(`${def.name} dibangun di (${x + 1},${y + 1}).`);
      sound.success();
    }
  }, [persist, selectedBld, sound]);

  const handleUnlockTech = useCallback((techId: string) => {
    const next = unlockTech(stateRef.current, techId);
    if (next === stateRef.current) return;
    const raised = next.era > stateRef.current.era;
    persist(next);
    if (raised) {
      updateBestScore(meta.slug, next.era, { mode: 'higher', label: `Era ${next.era}/8` });
      sound.milestone();
      setNotice(`Era baru terbuka: Era ${next.era} (${CIV_ERAS[next.era - 1]?.name ?? ''})!`);
    } else {
      sound.success();
    }
  }, [persist, sound]);

  const handleExpedition = useCallback(() => {
    const cur = stateRef.current;
    if (cur.resources.gold < 20) {
      setNotice('Ekspedisi butuh 20 Emas.');
      sound.error();
      return;
    }
    const gainSci = 14 + cur.era * 6;
    const gainOre = 10 + cur.era * 4;
    persist({
      ...cur,
      resources: {
        ...cur.resources,
        gold: cur.resources.gold - 20,
        science: cur.resources.science + gainSci,
        ore: cur.resources.ore + gainOre,
      },
    });
    setNotice(`Ekspedisi berhasil: +${gainSci} Riset & +${gainOre} Bijih.`);
    sound.success();
  }, [persist, sound]);

  const handleReset = useCallback(() => {
    const fresh = createInitialCivState(Date.now() & 0x7fffffff);
    removeStorageKey(SAVE_KEY);
    persist(fresh);
    setNotice('Peradaban baru dimulai di Zaman Batu.');
    sound.click();
  }, [persist, sound]);

  const saveBridge = useMemo<SaveSlotBridge>(() => ({
    schemaVersion: SAVE_SCHEMA_VERSION,
    lastSavedAt,
    byteSize: estimateSaveBytes(meta.slug, SAVE_SCHEMA_VERSION, state),
    exportCode: () => exportSaveCode(meta.slug, SAVE_SCHEMA_VERSION, state),
    importCode: (code: string) => {
      const res = importSaveCode(code, meta.slug, SAVE_SCHEMA_VERSION, validateCivSave);
      if (!res.ok) return { ok: false, error: res.reason };
      persist(res.data);
      return { ok: true };
    },
    resetSave: handleReset,
  }), [handleReset, lastSavedAt, persist, state]);

  const availableBuildings = useMemo(
    () => ALL_BUILDINGS.filter((b) => b.era <= state.era),
    [state.era],
  );

  const hud = (
    <>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] font-bold">
        Era {state.era}/8 · {activeEra?.name}
      </span>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] font-bold">
        Th {Math.floor(state.year)}
      </span>
      <span className="hidden sm:inline px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
        Pop {Math.floor(state.pop)}/{ratesInfo.popCap}
      </span>
    </>
  );

  return (
    <GameShell meta={meta} hud={hud} saveBridge={saveBridge} onReset={handleReset}>
      <div className="flex flex-col gap-3">
        <div className="tactile-card p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 flex-1 font-mono text-[11px] tabular-nums">
            {CIV_RESOURCES.map((r) => {
              const rate = ratesInfo.rates[r.id];
              return (
                <div key={r.id} className="rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-1 text-center">
                  <div className="text-[10px] font-sans font-semibold text-[var(--text-secondary)] truncate">{r.name}</div>
                  <div className="font-bold leading-tight">{Math.floor(state.resources[r.id])}</div>
                  <div className={`text-[9px] ${rate < 0 ? 'text-[var(--status-danger)]' : 'text-[#15803D]'}`}>
                    {rate >= 0 ? `+${rate.toFixed(1)}` : rate.toFixed(1)}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-1">
            {([0, 1, 2, 5] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                aria-pressed={speed === s}
                aria-label={s === 0 ? 'Jeda' : `Tempo ${s} kali`}
                className={`tactile-btn-flat min-h-[44px] min-w-[44px] touch-manipulation px-2 text-xs font-mono font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] ${
                  speed === s ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]'
                }`}
              >
                {s === 0 ? 'II' : `${s}×`}
              </button>
            ))}
          </div>
        </div>

        {(ratesInfo.warning || state.won) && (
          <div className={`rounded-[8px] border border-[var(--border-strong)] px-3.5 py-2 text-xs font-bold ${
            state.won ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#FEF3C7] text-[#92400E]'
          }`}>
            {state.won ? 'Kapal Koloni Antarbintang selesai! Peradabanmu mencapai bintang - teruskan bermain bebas.' : ratesInfo.warning}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 items-start">
          <div className="tactile-card p-3.5 flex flex-col gap-2.5">
            <MapGridCanvas state={state} selectedBuildingId={selectedBld} onTileClick={handleTileClick} />
            <p role="status" aria-live="polite" className="text-xs font-semibold text-center text-[var(--text-secondary)]">{notice}</p>
          </div>

          <aside className="tactile-card p-3.5 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setTechOpen(true)} className="tactile-btn min-h-[44px] touch-manipulation px-3 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]">
                Tech ({state.techs.length}/45)
              </button>
              <button type="button" onClick={handleExpedition} className="tactile-btn-flat min-h-[44px] touch-manipulation px-3 bg-[var(--bg-subtle)] text-xs font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]">
                Ekspedisi (20g)
              </button>
            </div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Bangunan Era 1–{state.era} ({availableBuildings.length})
            </h2>
            <div className="grid grid-cols-1 gap-1.5 max-h-[420px] overflow-y-auto pr-1">
              {availableBuildings.map((b) => {
                const active = selectedBld === b.id;
                const affordable = canAffordCiv(state.resources, b.cost);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBld(b.id)}
                    aria-pressed={active}
                    className={`tactile-btn-flat min-h-[44px] touch-manipulation p-2.5 text-left text-xs flex items-start justify-between gap-2 transition-colors duration-150 ease-[var(--ease-out-expo)] ${
                      active ? 'bg-[var(--accent-soft)] border-[var(--accent)]' : 'bg-[var(--bg-subtle)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded text-[11px] font-mono flex items-center justify-center border border-[var(--border-strong)] text-[#0F172A] shrink-0" style={{ backgroundColor: b.color }}>{b.glyph}</span>
                        <span className="truncate">{b.name} {b.wonder ? '★' : ''}</span>
                      </div>
                      <div className="font-mono text-[10px] text-[var(--text-secondary)] mt-0.5 truncate">{formatCostShort(b.cost)}</div>
                      {b.adj && <div className="text-[10px] font-semibold text-[#B45309]">{b.adj.label}</div>}
                    </div>
                    <span className={`font-mono text-[10px] font-bold shrink-0 ${affordable ? 'text-[#15803D]' : 'text-[var(--status-danger)]'}`}>
                      {affordable ? 'SIAP' : 'KURANG'}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>

      <TechTreeModal open={techOpen} era={state.era} science={state.resources.science} unlockedTechs={state.techs} onUnlock={handleUnlockTech} onClose={() => setTechOpen(false)} />
    </GameShell>
  );
}
