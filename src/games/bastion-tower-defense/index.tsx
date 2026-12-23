import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameShell } from '../../app/components/GameShell';
import type { SaveSlotBridge } from '../../app/components/SaveSlotModal';
import { useAppContext } from '../../app/components/AppContext';
import { estimateSaveBytes, exportSaveCode, importSaveCode } from '../../engine/saveManager';
import { useSound } from '../../engine/useSound';
import { readStorageJson, removeStorageKey, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import { meta } from './meta';
import { TD_MAPS, buildPathTileSet, getTdMap } from './maps';
import { getTowerDef, type TowerTypeId, type TargetPriority } from './towers';
import { buildWaveQueue } from './enemies';
import {
  SAVE_SCHEMA_VERSION, createInitialTdSave, createSimFromSave, stepTdSim,
  toSaveSnapshot, validateTdSave, type PlacedTower, type TdSaveState, type TdSimState,
} from './tdEngine';
import { TdCanvas } from './TdCanvas';
import { TdSidebar } from './TdSidebar';

const SAVE_KEY = 'save_bastion-tower-defense';

function computeRefund(tower: PlacedTower): number {
  const def = getTowerDef(tower.type);
  let spent = 0;
  for (let i = 0; i <= tower.tier; i += 1) {
    const tierStat = def.tiers[i];
    if (tierStat) spent += tierStat.cost;
  }
  return Math.round(spent * 0.7);
}

function nextTierOf(tower: PlacedTower): 1 | 2 | null {
  if (tower.tier >= 2) return null;
  return tower.tier === 0 ? 1 : 2;
}

export default function BastionTowerDefense() {
  const sound = useSound();
  const { reducedMotion } = useAppContext();
  const initialSave = useMemo(
    () => readStorageJson<TdSaveState | null>(SAVE_KEY, null, validateTdSave) ?? createInitialTdSave(),
    [],
  );
  const simRef = useRef<TdSimState>(createSimFromSave(initialSave));
  const [, setTick] = useState(0);
  const [buildType, setBuildType] = useState<TowerTypeId>('arrow');
  const [previewTile, setPreviewTile] = useState<{ x: number; y: number } | null>(null);
  const [selectedTowerId, setSelectedTowerId] = useState<number | null>(null);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [autoWave, setAutoWave] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(() => Date.now());
  const [status, setStatus] = useState('Ketuk petak kosong 2× untuk meninjau & membangun menara.');
  const speedRef = useRef(speed);
  const autoRef = useRef(autoWave);
  const reducedRef = useRef(reducedMotion);
  speedRef.current = speed;
  autoRef.current = autoWave;
  reducedRef.current = reducedMotion;

  const persistCurrent = useCallback(() => {
    const snap = toSaveSnapshot(simRef.current);
    writeStorageJson(SAVE_KEY, snap);
    setLastSavedAt(Date.now());
    updateBestScore(meta.slug, Math.max(1, snap.wave - 1), { mode: 'higher', label: `Wave ${Math.max(1, snap.wave - 1)}` });
  }, []);

  const launchWave = useCallback(() => {
    const sim = simRef.current;
    if (sim.waveActive || sim.gameOver) return;
    sim.spawnQueue = buildWaveQueue(sim.save.wave, sim.save.difficulty);
    sim.spawnTimer = 0.25;
    sim.waveActive = true;
    sound.click();
    setStatus(`Wave ${sim.save.wave}${sim.save.wave % 10 === 0 ? ' (BOSS!)' : ''} dimulai!`);
    setTick((n) => n + 1);
  }, [sound]);

  useEffect(() => {
    let last = performance.now();
    let uiTimer = 0;
    let rafId = 0;
    const loop = (now: number): void => {
      if (document.hidden) {
        last = now;
        rafId = window.requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const res = stepTdSim(simRef.current, dt * speedRef.current, !reducedRef.current);
      if (res.lostLife) sound.error();
      if (res.waveCleared) {
        sound.milestone();
        persistCurrent();
        if (simRef.current.save.wave === 51 && !simRef.current.victoryNotified) {
          simRef.current.victoryNotified = true;
          setStatus('VICTORY Wave 50! Lanjut ke mode Endless.');
        } else {
          setStatus(`Wave ${simRef.current.save.wave - 1} bersih! Auto-save tersimpan.`);
        }
        if (autoRef.current && !simRef.current.gameOver) launchWave();
      }
      uiTimer += dt;
      if (uiTimer >= 0.15) { uiTimer = 0; setTick((n) => n + 1); }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    const onVisibility = (): void => { last = performance.now(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.cancelAnimationFrame(rafId);
    };
  }, [launchWave, persistCurrent, sound]);

  const mapId = simRef.current.save.mapId;
  const pathSet = useMemo(() => buildPathTileSet(getTdMap(mapId)), [mapId]);

  const handleTileClick = useCallback((x: number, y: number) => {
    const sim = simRef.current;
    const existing = sim.towers.find((t) => t.x === x && t.y === y);
    if (existing) {
      setSelectedTowerId(existing.id);
      setPreviewTile(null);
      return;
    }
    setSelectedTowerId(null);
    if (pathSet.has(`${x},${y}`)) {
      setPreviewTile(null);
      setStatus('Tidak dapat membangun di atas jalur musuh.');
      return;
    }
    const def = getTowerDef(buildType);
    if (previewTile && previewTile.x === x && previewTile.y === y) {
      const cost = def.tiers[0].cost;
      if (sim.save.gold < cost) { setStatus(`Emas kurang untuk ${def.name} (${cost}g).`); sound.error(); return; }
      sim.save.gold -= cost;
      const placed: PlacedTower = {
        id: sim.nextEntityId++, type: buildType, x, y, tier: 0, priority: 'first', cooldown: 0,
      };
      sim.towers.push(placed);
      setPreviewTile(null);
      setSelectedTowerId(placed.id);
      sound.success();
      setStatus(`${def.name} dibangun!`);
      persistCurrent();
      setTick((n) => n + 1);
      return;
    }
    setPreviewTile({ x, y });
    setStatus(`Ketuk petak (${x + 1},${y + 1}) sekali lagi untuk bangun ${def.name} (${def.tiers[0].cost}g).`);
  }, [buildType, pathSet, persistCurrent, previewTile, sound]);

  const selectedTower = simRef.current.towers.find((t) => t.id === selectedTowerId);

  const handleUpgrade = useCallback(() => {
    if (!selectedTower) return;
    const nextTier = nextTierOf(selectedTower);
    if (nextTier === null) return;
    const def = getTowerDef(selectedTower.type);
    const cost = def.tiers[nextTier].cost;
    if (simRef.current.save.gold < cost) { sound.error(); return; }
    simRef.current.save.gold -= cost;
    selectedTower.tier = nextTier;
    sound.milestone();
    persistCurrent();
    setTick((n) => n + 1);
  }, [persistCurrent, selectedTower, sound]);

  const handleSell = useCallback(() => {
    if (!selectedTower) return;
    const refund = computeRefund(selectedTower);
    simRef.current.save.gold += refund;
    simRef.current.towers = simRef.current.towers.filter((t) => t.id !== selectedTower.id);
    setSelectedTowerId(null);
    sound.click();
    setStatus(`Menara dijual (+${refund}g).`);
    persistCurrent();
    setTick((n) => n + 1);
  }, [persistCurrent, selectedTower, sound]);

  const handlePriority = useCallback((priority: TargetPriority) => {
    if (!selectedTower) return;
    selectedTower.priority = priority;
    persistCurrent();
    setTick((n) => n + 1);
  }, [persistCurrent, selectedTower]);

  const handleMeteor = useCallback(() => {
    const sim = simRef.current;
    if (sim.meteorCd > 0 || sim.enemies.length === 0) return;
    sim.meteorCd = 25;
    const dmg = 140 + sim.save.wave * 24;
    for (const e of sim.enemies) { e.hp -= dmg; e.flashUntil = sim.simTime + 0.14; }
    sound.explosion();
    setStatus(`Hujan Meteor menghantam semua musuh (-${dmg} HP)!`);
    setTick((n) => n + 1);
  }, [sound]);

  const handleOverclock = useCallback(() => {
    const sim = simRef.current;
    if (sim.overclockCd > 0) return;
    sim.overclockCd = 22;
    sim.overclockUntil = sim.simTime + 6;
    sound.milestone();
    setStatus('Overclock aktif: seluruh menara +60% kecepatan selama 6 detik!');
    setTick((n) => n + 1);
  }, [sound]);

  const handleNewGame = useCallback((newMapId: string, diff: 'normal' | 'veteran') => {
    const fresh = createInitialTdSave(newMapId, diff);
    simRef.current = createSimFromSave(fresh);
    removeStorageKey(SAVE_KEY);
    writeStorageJson(SAVE_KEY, fresh);
    setPreviewTile(null); setSelectedTowerId(null); setLastSavedAt(Date.now());
    setStatus(`Peta ${getTdMap(newMapId).name} (${diff}) siap dimainkan.`);
    setTick((n) => n + 1);
  }, []);

  const saveBridge = useMemo<SaveSlotBridge>(() => ({
    schemaVersion: SAVE_SCHEMA_VERSION,
    lastSavedAt,
    byteSize: estimateSaveBytes(meta.slug, SAVE_SCHEMA_VERSION, toSaveSnapshot(simRef.current)),
    exportCode: () => exportSaveCode(meta.slug, SAVE_SCHEMA_VERSION, toSaveSnapshot(simRef.current)),
    importCode: (code: string) => {
      const res = importSaveCode(code, meta.slug, SAVE_SCHEMA_VERSION, validateTdSave);
      if (!res.ok) return { ok: false, error: res.reason };
      simRef.current = createSimFromSave(res.data);
      writeStorageJson(SAVE_KEY, res.data);
      setLastSavedAt(Date.now());
      setTick((n) => n + 1);
      return { ok: true };
    },
    resetSave: () => handleNewGame(simRef.current.save.mapId, simRef.current.save.difficulty),
  }), [handleNewGame, lastSavedAt]);

  const sim = simRef.current;
  const hud = (
    <div role="status" aria-live="polite" className="flex items-center gap-2 flex-wrap">
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] font-bold">Wave {sim.save.wave}</span>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEF3C7] text-[#92400E] font-bold">{sim.save.gold}g</span>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEE2E2] text-[#7F1D1D] font-bold">HP {sim.save.lives}</span>
    </div>
  );

  return (
    <GameShell meta={meta} hud={hud} saveBridge={saveBridge} onReset={() => handleNewGame(sim.save.mapId, sim.save.difficulty)}>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 items-start">
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {TD_MAPS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleNewGame(m.id, sim.save.difficulty)}
                  aria-pressed={sim.save.mapId === m.id}
                  className={`tactile-btn-flat min-h-[44px] touch-manipulation px-2.5 text-xs font-bold whitespace-nowrap ${sim.save.mapId === m.id ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg-subtle)]'}`}
                >
                  {m.name}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleNewGame(sim.save.mapId, sim.save.difficulty === 'normal' ? 'veteran' : 'normal')}
              aria-label={`Tingkat kesulitan ${sim.save.difficulty}, ketuk untuk mengganti`}
              className="tactile-btn-flat min-h-[44px] touch-manipulation px-2.5 text-xs font-mono font-bold bg-[var(--bg-subtle)] uppercase"
            >
              {sim.save.difficulty}
            </button>
          </div>
          <TdCanvas simRef={simRef} previewTile={previewTile} selectedTowerId={selectedTowerId} buildType={buildType} onTileClick={handleTileClick} reducedMotion={reducedMotion} />
          <p role="status" aria-live="polite" className="text-xs font-semibold text-[var(--text-secondary)] text-center">{sim.gameOver ? 'Benteng runtuh! Tekan Reset untuk mencoba strategi baru.' : status}</p>
        </div>

        <TdSidebar
          sim={sim}
          buildType={buildType}
          onSelectBuild={(id) => { setBuildType(id); setSelectedTowerId(null); }}
          speed={speed}
          onToggleSpeed={() => setSpeed((s) => (s === 1 ? 2 : 1))}
          autoWave={autoWave}
          onToggleAuto={() => setAutoWave((a) => !a)}
          onLaunchWave={launchWave}
          onMeteor={handleMeteor}
          onOverclock={handleOverclock}
          selectedTower={selectedTower}
          onPriorityChange={handlePriority}
          onUpgrade={handleUpgrade}
          onSell={handleSell}
        />
      </div>
    </GameShell>
  );
}
