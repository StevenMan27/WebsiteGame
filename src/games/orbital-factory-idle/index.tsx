import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { GameShell } from '../../app/components/GameShell';
import type { SaveSlotBridge } from '../../app/components/SaveSlotModal';
import { formatCompactNumber, formatDurationMs } from '../../engine/mathUtils';
import { estimateSaveBytes, exportSaveCode, importSaveCode } from '../../engine/saveManager';
import { useSound } from '../../engine/useSound';
import { readStorageJson, removeStorageKey, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import { meta } from './meta';
import { ERAS, RESEARCH, RESOURCES, type MachineDef, type ResourceId } from './data';
import {
  SAVE_SCHEMA_VERSION, canAfford, computeEconomy, computeOfflineGain,
  createInitialFactoryState, deductCost, evaluateAchievements, getMachineCost,
  performPrestige, stepEconomy, validateFactorySave, type FactoryState,
} from './engine';
import { DysonCanvas } from './components/DysonCanvas';
import { FactoryTabs } from './components/FactoryTabs';

const SAVE_KEY = 'save_orbital-factory-idle';

interface OfflineSummary {
  elapsedSec: number;
  gained: Partial<Record<ResourceId, number>>;
}

export default function OrbitalFactoryIdle() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();

  const [state, setState] = useState<FactoryState>(() => {
    const loaded = readStorageJson<FactoryState | null>(SAVE_KEY, null, validateFactorySave);
    return loaded ?? createInitialFactoryState();
  });
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(() => Date.now());
  const [announcement, setAnnouncement] = useState('');
  const [offlineModal, setOfflineModal] = useState<OfflineSummary | null>(() => {
    const loaded = readStorageJson<FactoryState | null>(SAVE_KEY, null, validateFactorySave);
    if (!loaded) return null;
    const summary = computeOfflineGain(loaded, Date.now());
    return summary.elapsedSec > 0 && Object.keys(summary.gained).length > 0 ? summary : null;
  });

  const stateRef = useRef(state);
  stateRef.current = state;
  const lastEraRef = useRef(state.era);

  // Simulation tick (4 Hz) + safe clamped dt.
  useEffect(() => {
    let last = Date.now();
    const id = window.setInterval(() => {
      const now = Date.now();
      const dtSec = Math.min(2, Math.max(0.05, (now - last) / 1000));
      last = now;
      setState((prev) => stepEconomy(prev, dtSec, now));
    }, 250);
    return () => window.clearInterval(id);
  }, []);

  // Auto-save every 10 seconds + best era tracker.
  useEffect(() => {
    const id = window.setInterval(() => {
      const snapshot = { ...stateRef.current, lastTickAt: Date.now() };
      writeStorageJson(SAVE_KEY, snapshot);
      setLastSavedAt(snapshot.lastTickAt);
    }, 10_000);
    return () => {
      window.clearInterval(id);
      writeStorageJson(SAVE_KEY, { ...stateRef.current, lastTickAt: Date.now() });
    };
  }, []);

  useEffect(() => {
    if (state.era > lastEraRef.current) {
      lastEraRef.current = state.era;
      sound.milestone();
      updateBestScore(meta.slug, state.era, { mode: 'higher', label: `Era ${state.era}/5` });
      const eraName = ERAS[state.era - 1]?.name ?? `Era ${state.era}`;
      setAnnouncement(`Era ${state.era}/5 tercapai: ${eraName}`);
    }
  }, [sound, state.era]);

  const econ = useMemo(() => computeEconomy(state), [state]);

  const handleMine = useCallback(() => {
    sound.click();
    setState((prev) => {
      const bonus = 1 + prev.darkMatter * 0.25 + (prev.era - 1) * 1.5;
      const next: FactoryState = {
        ...prev,
        resources: { ...prev.resources, regolith: prev.resources.regolith + bonus },
        totalClicks: prev.totalClicks + 1,
      };
      return { ...next, achievements: evaluateAchievements(next, econ.totalMachines) };
    });
  }, [econ.totalMachines, sound]);

  const handleBuyMachine = useCallback(
    (def: MachineDef, qty: number) => {
      setState((prev) => {
        const owned = prev.machines[def.id] ?? 0;
        const cost = getMachineCost(def, owned, qty);
        if (!canAfford(prev.resources, cost)) return prev;
        sound.success();
        const next: FactoryState = {
          ...prev,
          resources: deductCost(prev.resources, cost),
          machines: { ...prev.machines, [def.id]: owned + qty },
        };
        const nextEcon = computeEconomy(next);
        return { ...next, achievements: evaluateAchievements(next, nextEcon.totalMachines) };
      });
    },
    [sound],
  );

  const handleBuyResearch = useCallback(
    (techId: string) => {
      const tech = RESEARCH.find((r) => r.id === techId);
      if (!tech) return;
      setState((prev) => {
        if (prev.research.includes(techId) || !canAfford(prev.resources, tech.cost)) return prev;
        sound.milestone();
        const next: FactoryState = {
          ...prev,
          resources: deductCost(prev.resources, tech.cost),
          research: [...prev.research, techId],
        };
        const nextEcon = computeEconomy(next);
        return { ...next, achievements: evaluateAchievements(next, nextEcon.totalMachines) };
      });
    },
    [sound],
  );

  const handlePrestige = useCallback(() => {
    sound.milestone();
    setState((prev) => {
      const next = performPrestige(prev, Date.now());
      writeStorageJson(SAVE_KEY, next);
      setLastSavedAt(next.lastTickAt);
      return next;
    });
  }, [sound]);

  const handleClaimOffline = useCallback(() => {
    if (!offlineModal) return;
    sound.success();
    setState((prev) => {
      const nextRes = { ...prev.resources };
      for (const r of RESOURCES) {
        const add = offlineModal.gained[r.id];
        if (add && add > 0) nextRes[r.id] += add;
      }
      const next = { ...prev, resources: nextRes, lastTickAt: Date.now() };
      writeStorageJson(SAVE_KEY, next);
      return next;
    });
    setOfflineModal(null);
  }, [offlineModal, sound]);

  const handleReset = useCallback(() => {
    const fresh = createInitialFactoryState();
    removeStorageKey(SAVE_KEY);
    writeStorageJson(SAVE_KEY, fresh);
    setState(fresh);
    setOfflineModal(null);
    setLastSavedAt(fresh.lastTickAt);
    lastEraRef.current = 1;
    sound.click();
  }, [sound]);

  const saveBridge = useMemo<SaveSlotBridge>(
    () => ({
      schemaVersion: SAVE_SCHEMA_VERSION,
      lastSavedAt,
      byteSize: estimateSaveBytes(meta.slug, SAVE_SCHEMA_VERSION, state),
      exportCode: () => exportSaveCode(meta.slug, SAVE_SCHEMA_VERSION, state),
      importCode: (code: string) => {
        const res = importSaveCode(code, meta.slug, SAVE_SCHEMA_VERSION, validateFactorySave);
        if (!res.ok) return { ok: false, error: res.reason };
        const loaded = { ...res.data, lastTickAt: Date.now() };
        setState(loaded);
        writeStorageJson(SAVE_KEY, loaded);
        setLastSavedAt(loaded.lastTickAt);
        lastEraRef.current = loaded.era;
        return { ok: true };
      },
      resetSave: handleReset,
    }),
    [handleReset, lastSavedAt, state],
  );

  const activeEra = ERAS[state.era - 1] ?? ERAS[0];
  const nextEra = ERAS[state.era];
  const powerPct = Math.round(econ.efficiency * 100);
  const hud = (
    <>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] font-bold">
        Era {state.era}/5
      </span>
      <span className={`px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] font-bold ${powerPct < 100 ? 'bg-[#FEE2E2] text-[#7F1D1D]' : 'bg-[#DCFCE7] text-[#14532D]'}`}>
        Daya {powerPct}%
      </span>
      <span className="hidden sm:inline px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
        DM {state.darkMatter}
      </span>
    </>
  );

  return (
    <GameShell meta={meta} hud={hud} saveBridge={saveBridge} onReset={handleReset}>
      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4 items-start">
        <aside className="flex flex-col gap-4">
          <div className="tactile-card p-3.5 flex flex-col gap-3">
            <DysonCanvas era={state.era} swarmCount={state.resources.swarm} totalMachines={econ.totalMachines} efficiency={econ.efficiency} reducedMotion={reducedMotion} />
            <div className="flex items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-bold text-sm">{activeEra?.name}</div>
                <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                  {nextEra
                    ? `Target Era ${nextEra.id}: ${formatCompactNumber(state.resources[activeEra?.goalRes ?? 'metal'], 0)}/${formatCompactNumber(activeEra?.goalAmount ?? 100, 0)} ${RESOURCES.find((r) => r.id === activeEra?.goalRes)?.name ?? ''}`
                    : 'Era Maksimal Tercapai!'}
                </div>
              </div>
              <button
                type="button"
                onClick={handleMine}
                className="tactile-btn min-h-[44px] touch-manipulation px-4 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold whitespace-nowrap transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
              >
                + Tambang Regolith
              </button>
            </div>
            <div className="rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5 text-xs font-mono flex items-center justify-between tabular-nums">
              <span>{formatCompactNumber(econ.powerGen, 0)} MW / {formatCompactNumber(econ.powerDemand, 0)} MW</span>
              <span className={powerPct < 100 ? 'font-bold text-[var(--status-danger)]' : 'font-bold text-[#15803D]'}>
                {powerPct < 100 ? `Bottleneck (${powerPct}%)` : 'Optimal (100%)'}
              </span>
            </div>
          </div>

          <section aria-label="Inventaris Resource" className="tactile-card p-3.5 flex flex-col gap-2">
            <h2 className="text-sm font-bold">Resource ({RESOURCES.filter((r) => r.era <= state.era).length}/12)</h2>
            <div className="grid grid-cols-2 gap-1.5 font-mono text-xs tabular-nums">
              {RESOURCES.filter((r) => r.era <= state.era && r.id !== 'energy').map((r) => (
                <div key={r.id} className="rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2.5 py-1.5">
                  <div className="text-[11px] font-sans font-semibold text-[var(--text-secondary)] truncate">{r.name}</div>
                  <div className="font-bold text-sm leading-tight">{formatCompactNumber(state.resources[r.id], 1)}</div>
                  <div className="text-[10px] text-[#15803D]">+{formatCompactNumber(econ.rates[r.id], 1)}/d</div>
                </div>
              ))}
            </div>
          </section>
        </aside>

        <FactoryTabs state={state} econ={econ} onBuyMachine={handleBuyMachine} onBuyResearch={handleBuyResearch} onPrestige={handlePrestige} />
      </div>

      {offlineModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1120]/75">
          <div className="tactile-card max-w-md w-full p-5 flex flex-col gap-3 text-center">
            <h2 className="text-xl font-bold">Selamat Datang Kembali!</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Pabrik orbitalmu tetap berjalan selama <strong className="font-mono">{formatDurationMs(offlineModal.elapsedSec * 1000, false)}</strong> (batas maks 24 jam).
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
              {RESOURCES.filter((r) => (offlineModal.gained[r.id] ?? 0) > 0).map((r) => (
                <div key={r.id} className="p-2 rounded border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
                  {r.name}: <strong>+{formatCompactNumber(offlineModal.gained[r.id] ?? 0, 1)}</strong>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleClaimOffline}
              className="tactile-btn min-h-[44px] touch-manipulation px-5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
            >
              Klaim Hasil Offline
            </button>
          </div>
        </div>
      )}
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">{announcement}</p>
    </GameShell>
  );
}
