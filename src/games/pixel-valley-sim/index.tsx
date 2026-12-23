import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { GameShell } from '../../app/components/GameShell';
import type { SaveSlotBridge } from '../../app/components/SaveSlotModal';
import { estimateSaveBytes, exportSaveCode, importSaveCode } from '../../engine/saveManager';
import { readStorageJson, removeStorageKey, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import { MUSEUM_TOTAL, SEASONS, SEEDS, TOOL_TIERS, type FishDef } from './data';
import { FarmCanvas } from './FarmCanvas';
import {
  advanceDay, createInitialFarmSave, getSeasonId, getSeedDef, isCropMature,
  plotIndex, SAVE_SCHEMA_VERSION, validateFarmSave, type FarmSaveState,
} from './farmEngine';
import { FishingMiniGame } from './FishingMiniGame';
import { meta } from './meta';
import { VillageTabs } from './VillageTabs';

type ToolId = 'hoe' | 'water' | 'plant' | 'harvest' | 'sprinkler';
type TabId = 'farm' | 'fish' | 'barn' | 'quest' | 'museum';

const SAVE_KEY = 'save_pixel-valley-sim';
const SPRINKLER_COST = 120;
const TABS: readonly (readonly [TabId, string])[] = [
  ['farm', 'Kebun'], ['fish', 'Mancing'], ['barn', 'Ternak'], ['quest', 'Quest'], ['museum', 'Museum'],
];
const TOOL_OPTIONS: readonly (readonly [ToolId, string])[] = [
  ['hoe', 'Cangkul'], ['water', 'Siram'], ['plant', 'Tanam'], ['harvest', 'Panen'], ['sprinkler', `Sprinkler ${SPRINKLER_COST}g`],
];
const BTN_BASE = 'rounded-[8px] border border-[var(--border-strong)] min-h-[44px] touch-manipulation cursor-pointer';

export default function PixelValleySimGame() {
  const { reducedMotion } = useAppContext();
  const [state, setState] = useState<FarmSaveState>(() => {
    const raw = readStorageJson<unknown>(SAVE_KEY, null);
    return (raw ? validateFarmSave(raw) : null) ?? createInitialFarmSave();
  });
  const [tool, setTool] = useState<ToolId>('hoe');
  const [tab, setTab] = useState<TabId>('farm');
  const [seedId, setSeedId] = useState<string>('s01');
  const [toast, setToast] = useState('Selamat datang di Pixel Valley! Mulai cangkul & tanam benih.');
  const [lastSavedAt, setLastSavedAt] = useState<number>(() => Date.now());
  const stateRef = useRef(state);
  stateRef.current = state;

  const season = SEASONS[state.seasonIdx % 4] ?? SEASONS[0];
  const seasonId = getSeasonId(state.seasonIdx);
  const seasonalSeeds = useMemo(() => SEEDS.filter((s) => s.season === seasonId), [seasonId]);
  const tierInfo = TOOL_TIERS[state.toolTier] ?? TOOL_TIERS[0];
  const energyCost = tierInfo?.energyCost ?? 4;

  useEffect(() => {
    if (!seasonalSeeds.some((s) => s.id === seedId)) {
      const first = seasonalSeeds[0];
      if (first) setSeedId(first.id);
    }
  }, [seasonalSeeds, seedId]);

  const persistState = useCallback((next: FarmSaveState): void => {
    writeStorageJson(SAVE_KEY, next);
    setLastSavedAt(Date.now());
    updateBestScore(meta.slug, next.museum.length);
  }, []);

  const commit = useCallback((updater: (prev: FarmSaveState) => FarmSaveState): void => {
    setState((prev) => {
      const next = updater(prev);
      if (next !== prev) persistState(next);
      return next;
    });
  }, [persistState]);

  const handleSleep = useCallback((exhausted = false): void => {
    commit((prev) => {
      const { next, summary } = advanceDay(prev, exhausted);
      setToast(summary);
      return next;
    });
  }, [commit]);

  const handleTileClick = useCallback((x: number, y: number): void => {
    const cur = stateRef.current;
    const idx = plotIndex(x, y);
    const p = cur.plots[idx];
    if (!p) return;

    if (tool === 'harvest' && isCropMature(p)) {
      const def = getSeedDef(p.cropId);
      if (!def) return;
      commit((prev) => {
        const plots = prev.plots.map((pl, i) => (i === idx ? { ...pl, cropId: null, growthDays: 0 } : pl));
        const museum = prev.museum.includes(def.id) ? prev.museum : [...prev.museum, def.id];
        const harvestedCounts = { ...prev.harvestedCounts, [def.id]: (prev.harvestedCounts[def.id] ?? 0) + 1 };
        setToast(`Panen ${def.name} (+${def.sellPrice}g)${museum.length > prev.museum.length ? ' · Item Museum baru!' : ''}`);
        return { ...prev, gold: prev.gold + def.sellPrice, plots, museum, harvestedCounts };
      });
      return;
    }

    if (tool === 'sprinkler') {
      if (p.sprinkler) { setToast('Sprinkler sudah terpasang di petak ini.'); return; }
      if (cur.gold < SPRINKLER_COST) { setToast(`Butuh ${SPRINKLER_COST}g untuk membeli Sprinkler.`); return; }
      commit((prev) => {
        const plots = prev.plots.map((pl, i) => (i === idx ? { ...pl, sprinkler: true, cropId: null, growthDays: 0 } : pl));
        setToast('Sprinkler dipasang! Menyiram 3×3 otomatis setiap pagi.');
        return { ...prev, gold: prev.gold - SPRINKLER_COST, plots };
      });
      return;
    }

    if (tool === 'plant') {
      if (!p.tilled || p.cropId || p.sprinkler) { setToast('Cangkul petak kosong terlebih dulu.'); return; }
      const def = getSeedDef(seedId);
      if (!def || def.season !== seasonId) { setToast('Pilih benih sesuai musim saat ini.'); return; }
      if (cur.gold < def.seedCost) { setToast(`Gold kurang untuk membeli ${def.name}.`); return; }
      commit((prev) => {
        const plots = prev.plots.map((pl, i) => (i === idx ? { ...pl, cropId: def.id, growthDays: 0 } : pl));
        setToast(`Menanam ${def.name} (${def.days} hari panen).`);
        return { ...prev, gold: prev.gold - def.seedCost, plots };
      });
      return;
    }

    if (cur.energy < energyCost) { handleSleep(true); return; }

    if (tool === 'hoe' && !p.tilled && !p.sprinkler) {
      commit((prev) => ({
        ...prev,
        energy: prev.energy - energyCost,
        plots: prev.plots.map((pl, i) => (i === idx ? { ...pl, tilled: true } : pl)),
      }));
    } else if (tool === 'water' && p.tilled && !p.watered) {
      commit((prev) => ({
        ...prev,
        energy: prev.energy - energyCost,
        plots: prev.plots.map((pl, i) => (i === idx ? { ...pl, watered: true } : pl)),
      }));
    }
  }, [commit, energyCost, handleSleep, seasonId, seedId, tool]);

  const handleFishCast = useCallback((): boolean => {
    const cost = Math.max(2, energyCost);
    if (stateRef.current.energy < cost) return false;
    commit((prev) => ({ ...prev, energy: prev.energy - cost }));
    return true;
  }, [commit, energyCost]);

  const handleFishCatch = useCallback((fish: FishDef): void => {
    commit((prev) => {
      const museum = prev.museum.includes(fish.id) ? prev.museum : [...prev.museum, fish.id];
      setToast(`Tangkapan ${fish.name} terjual +${fish.sellPrice}g!`);
      return { ...prev, gold: prev.gold + fish.sellPrice, museum };
    });
  }, [commit]);

  const handleUpgradeTool = useCallback((): void => {
    const nextTier = TOOL_TIERS[state.toolTier + 1];
    if (!nextTier || state.gold < nextTier.upgradeCost) return;
    commit((prev) => ({ ...prev, gold: prev.gold - nextTier.upgradeCost, toolTier: prev.toolTier + 1 }));
    setToast(`Alat ditingkatkan ke ${nextTier.name}!`);
  }, [commit, state.gold, state.toolTier]);

  const handleBuyLivestock = useCallback((id: string, cost: number, name: string): void => {
    if (state.gold < cost) { setToast(`Gold kurang untuk membeli ${name}.`); return; }
    commit((prev) => ({
      ...prev,
      gold: prev.gold - cost,
      livestock: { ...prev.livestock, [id]: (prev.livestock[id] ?? 0) + 1 },
    }));
    setToast(`Membeli ${name}! Penghasilan masuk setiap pagi.`);
  }, [commit, state.gold]);

  const handleClaimQuest = useCallback((qid: string, targetItem: string, qty: number, reward: number): void => {
    if ((state.harvestedCounts[targetItem] ?? 0) < qty || state.completedQuests.includes(qid)) return;
    commit((prev) => ({
      ...prev,
      gold: prev.gold + reward,
      harvestedCounts: { ...prev.harvestedCounts, [targetItem]: (prev.harvestedCounts[targetItem] ?? 0) - qty },
      completedQuests: [...prev.completedQuests, qid],
    }));
    setToast(`Quest selesai! Hadiah +${reward}g.`);
  }, [commit, state.completedQuests, state.harvestedCounts]);

  const handleReset = useCallback((): void => {
    removeStorageKey(SAVE_KEY);
    const fresh = createInitialFarmSave();
    setState(fresh);
    persistState(fresh);
    setToast('Kebun baru dimulai.');
  }, [persistState]);

  const saveBridge = useMemo<SaveSlotBridge>(() => ({
    schemaVersion: SAVE_SCHEMA_VERSION,
    lastSavedAt,
    byteSize: estimateSaveBytes(meta.slug, SAVE_SCHEMA_VERSION, state),
    exportCode: () => exportSaveCode(meta.slug, SAVE_SCHEMA_VERSION, state),
    importCode: (code: string) => {
      const res = importSaveCode(code, meta.slug, SAVE_SCHEMA_VERSION, validateFarmSave);
      if (!res.ok) return { ok: false, message: res.reason };
      setState(res.data);
      persistState(res.data);
      return { ok: true, message: 'Save Pixel Valley berhasil dipulihkan.' };
    },
    resetSave: handleReset,
  }), [handleReset, lastSavedAt, persistState, state]);

  const nextTier = TOOL_TIERS[state.toolTier + 1];
  const hud = (
    <div className="flex items-center gap-2 text-xs font-extrabold tabular-nums">
      <span className="px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">Thn {state.year} · {season?.name} H{state.day}</span>
      <span className="px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEF3C7] text-[#92400E]">{state.gold}g</span>
      <span className="px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#DCFCE7] text-[#166534]">E:{state.energy}</span>
      <span className="hidden sm:inline px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#E0E7FF] text-[#3730A3]">{state.museum.length}/{MUSEUM_TOTAL}</span>
    </div>
  );

  return (
    <GameShell meta={meta} hud={hud} onReset={handleReset} saveBridge={saveBridge}>
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-3">
        {state.day >= 25 && (
          <div className="rounded-[10px] border border-[#B45309] bg-[#FEF3C7] px-3 py-2 text-xs font-extrabold text-[#92400E]">
            Peringatan Akhir Musim: Hari {state.day}/28. Panen tanaman sebelum hari ke-29 agar tidak layu!
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Menu desa">
            {TABS.map(([id, label]) => (
              <button key={id} type="button" onClick={() => setTab(id)} aria-pressed={tab === id}
                className={`${BTN_BASE} px-3 py-1.5 text-xs font-extrabold ${tab === id ? 'bg-[#0F172A] text-white' : 'bg-[var(--surface-card)] text-[var(--text-primary)]'}`}>
                {label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => handleSleep(false)}
            className={`${BTN_BASE} bg-[#4F46E5] px-3 py-1.5 text-xs font-extrabold text-white`}>
            Tidur / Hari Berikutnya
          </button>
        </div>
        <p role="status" aria-live="polite" className="text-xs font-bold text-[var(--text-secondary)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-[8px] px-3 py-1.5">{toast}</p>
        {tab === 'farm' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-3">
            <FarmCanvas state={state} reducedMotion={reducedMotion} onTileClick={handleTileClick} />
            <div className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Pilih alat">
                {TOOL_OPTIONS.map(([id, label]) => (
                  <button key={id} type="button" onClick={() => setTool(id)} aria-pressed={tool === id}
                    className={`${BTN_BASE} px-2 py-2 text-xs font-extrabold ${id === 'sprinkler' ? 'col-span-2' : ''} ${tool === id ? 'bg-[#16A34A] text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'}`}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold text-[var(--text-muted)] uppercase">Benih {season?.name}</span>
                {seasonalSeeds.map((s) => (
                  <button key={s.id} type="button" onClick={() => { setSeedId(s.id); setTool('plant'); }} aria-pressed={seedId === s.id}
                    className={`rounded-[7px] border min-h-[44px] touch-manipulation px-2 py-1.5 text-left text-xs font-bold flex justify-between cursor-pointer ${seedId === s.id ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]' : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'}`}>
                    <span>{s.name} ({s.days}h)</span><span>{s.seedCost}g/{s.sellPrice}g</span>
                  </button>
                ))}
              </div>
              <div className="border-t border-[var(--border-subtle)] pt-2 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-[var(--text-muted)]">Alat: {tierInfo?.name} ({energyCost} energi/aksi)</span>
                {nextTier && (
                  <button type="button" onClick={handleUpgradeTool} disabled={state.gold < nextTier.upgradeCost}
                    className={`${BTN_BASE} bg-[#F59E0B] disabled:opacity-45 px-2 py-1.5 text-xs font-extrabold text-[#0F172A]`}>
                    Upgrade ke {nextTier.name} ({nextTier.upgradeCost}g)
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
        {tab === 'fish' && (
          <FishingMiniGame season={seasonId} energy={state.energy} energyCost={Math.max(2, energyCost)}
            onCast={handleFishCast} onCatch={handleFishCatch} onMiss={() => setToast('Ikan berhasil meloloskan diri.')} />
        )}
        {(tab === 'barn' || tab === 'quest' || tab === 'museum') && (
          <VillageTabs tab={tab} state={state} onBuyLivestock={handleBuyLivestock} onClaimQuest={handleClaimQuest} />
        )}
      </div>
    </GameShell>
  );
}
