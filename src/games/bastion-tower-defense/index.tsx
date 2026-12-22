import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameShell } from '../../app/components/GameShell';
import type { SaveSlotBridge } from '../../app/components/SaveSlotModal';
import { estimateSaveBytes, exportSaveCode, importSaveCode } from '../../engine/saveManager';
import { useSound } from '../../engine/useSound';
import { readStorageJson, removeStorageKey, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import { meta } from './meta';
import { TD_MAPS, buildPathTileSet, getTdMap } from './maps';
import { TARGET_PRIORITIES, TOWERS, getTowerDef, type TowerTypeId } from './towers';
import { buildWaveQueue } from './enemies';
import {
  SAVE_SCHEMA_VERSION, createInitialTdSave, createSimFromSave, stepTdSim,
  toSaveSnapshot, validateTdSave, type TdSaveState, type TdSimState,
} from './tdEngine';
import { TdCanvas } from './TdCanvas';

const SAVE_KEY = 'save_bastion-tower-defense';

export default function BastionTowerDefense() {
  const sound = useSound();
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
  speedRef.current = speed;
  autoRef.current = autoWave;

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
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!document.hidden) {
        const res = stepTdSim(simRef.current, dt * speedRef.current);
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
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [launchWave, persistCurrent, sound]);

  const pathSet = useMemo(() => buildPathTileSet(getTdMap(simRef.current.save.mapId)), [simRef.current.save.mapId]);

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
      const placed = { id: sim.nextEntityId++, type: buildType, x, y, tier: 0 as const, priority: 'first' as const, cooldown: 0 };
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
    if (!selectedTower || selectedTower.tier >= 2) return;
    const def = getTowerDef(selectedTower.type);
    const nextTier = (selectedTower.tier + 1) as 1 | 2;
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
    const def = getTowerDef(selectedTower.type);
    let spent = 0;
    for (let i = 0; i <= selectedTower.tier; i += 1) spent += def.tiers[i as 0 | 1 | 2].cost;
    const refund = Math.round(spent * 0.7);
    simRef.current.save.gold += refund;
    simRef.current.towers = simRef.current.towers.filter((t) => t.id !== selectedTower.id);
    setSelectedTowerId(null);
    sound.click();
    setStatus(`Menara dijual (+${refund}g).`);
    persistCurrent();
    setTick((n) => n + 1);
  }, [persistCurrent, selectedTower, sound]);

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

  const handleNewGame = useCallback((mapId: string, diff: 'normal' | 'veteran') => {
    const fresh = createInitialTdSave(mapId, diff);
    simRef.current = createSimFromSave(fresh);
    removeStorageKey(SAVE_KEY);
    writeStorageJson(SAVE_KEY, fresh);
    setPreviewTile(null); setSelectedTowerId(null); setLastSavedAt(Date.now());
    setStatus(`Peta ${getTdMap(mapId).name} (${diff}) siap dimainkan.`);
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
    <>
      <span className="px-2.5 py-1 rounded-[6px] border-2 border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] font-bold">Wave {sim.save.wave}</span>
      <span className="px-2.5 py-1 rounded-[6px] border-2 border-[var(--border-strong)] bg-[#FEF3C7] text-[#92400E] font-bold">{sim.save.gold}g</span>
      <span className="px-2.5 py-1 rounded-[6px] border-2 border-[var(--border-strong)] bg-[#FEE2E2] text-[#7F1D1D] font-bold">HP {sim.save.lives}</span>
    </>
  );

  return (
    <GameShell meta={meta} hud={hud} saveBridge={saveBridge} onReset={() => handleNewGame(sim.save.mapId, sim.save.difficulty)}>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 items-start">
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {TD_MAPS.map((m) => (
                <button key={m.id} type="button" onClick={() => handleNewGame(m.id, sim.save.difficulty)} className={`tactile-btn-flat min-h-[38px] px-2.5 text-xs font-bold whitespace-nowrap ${sim.save.mapId === m.id ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg-subtle)]'}`}>{m.name}</button>
              ))}
            </div>
            <button type="button" onClick={() => handleNewGame(sim.save.mapId, sim.save.difficulty === 'normal' ? 'veteran' : 'normal')} className="tactile-btn-flat min-h-[38px] px-2.5 text-xs font-mono font-bold bg-[var(--bg-subtle)] uppercase">{sim.save.difficulty}</button>
          </div>
          <TdCanvas simRef={simRef} previewTile={previewTile} selectedTowerId={selectedTowerId} buildType={buildType} onTileClick={handleTileClick} />
          <p className="text-xs font-semibold text-[var(--text-secondary)] text-center">{sim.gameOver ? 'Benteng runtuh! Tekan Reset untuk mencoba strategi baru.' : status}</p>
        </div>

        <aside className="tactile-card p-3.5 flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-1.5">
            <button type="button" disabled={sim.waveActive || sim.gameOver} onClick={launchWave} className="tactile-btn min-h-[44px] col-span-2 bg-[#16A34A] text-white text-xs font-bold disabled:opacity-45">{sim.waveActive ? `Wave ${sim.save.wave} Jalan...` : `Mulai Wave ${sim.save.wave}`}</button>
            <button type="button" onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))} className="tactile-btn-flat min-h-[44px] font-mono text-xs font-bold bg-[var(--bg-subtle)]">{speed}×</button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <button type="button" onClick={() => setAutoWave((a) => !a)} className={`tactile-btn-flat min-h-[40px] text-[11px] font-bold ${autoWave ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]' : 'bg-[var(--bg-subtle)]'}`}>Auto: {autoWave ? 'ON' : 'OFF'}</button>
            <button type="button" disabled={sim.meteorCd > 0} onClick={handleMeteor} className="tactile-btn-flat min-h-[40px] text-[11px] font-bold bg-[#FEE2E2] text-[#7F1D1D] disabled:opacity-45">{sim.meteorCd > 0 ? `Met ${Math.ceil(sim.meteorCd)}s` : 'Meteor'}</button>
            <button type="button" disabled={sim.overclockCd > 0} onClick={handleOverclock} className="tactile-btn-flat min-h-[40px] text-[11px] font-bold bg-[#DBEAFE] text-[#1D4ED8] disabled:opacity-45">{sim.overclockCd > 0 ? `OC ${Math.ceil(sim.overclockCd)}s` : 'Overclock'}</button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {TOWERS.map((t) => (
              <button key={t.id} type="button" onClick={() => { setBuildType(t.id); setSelectedTowerId(null); }} className={`tactile-btn-flat p-2 text-left text-xs ${buildType === t.id ? 'bg-[var(--accent-soft)] border-[var(--accent)]' : 'bg-[var(--bg-subtle)]'}`}>
                <div className="font-bold flex items-center justify-between"><span>{t.name}</span><span className="font-mono text-[10px]">{t.tiers[0].cost}g</span></div>
                <div className="text-[10px] text-[var(--text-secondary)] truncate">{t.desc}</div>
              </button>
            ))}
          </div>

          {selectedTower && (
            <div className="rounded-[8px] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5 flex flex-col gap-2 text-xs">
              <div className="font-bold flex justify-between"><span>{getTowerDef(selectedTower.type).name} Tier {selectedTower.tier + 1}/3</span></div>
              <div className="grid grid-cols-4 gap-1">
                {TARGET_PRIORITIES.map((pr) => (
                  <button key={pr.id} type="button" onClick={() => { selectedTower.priority = pr.id; persistCurrent(); setTick((n) => n + 1); }} className={`min-h-[32px] rounded border border-[var(--border-strong)] text-[10px] font-bold ${selectedTower.priority === pr.id ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg-surface)]'}`}>{pr.label}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" disabled={selectedTower.tier >= 2} onClick={handleUpgrade} className="tactile-btn-flat min-h-[38px] bg-[var(--accent)] text-[var(--accent-ink)] font-bold disabled:opacity-40">{selectedTower.tier >= 2 ? 'MAX' : `Upgrade (${getTowerDef(selectedTower.type).tiers[(selectedTower.tier + 1) as 1 | 2].cost}g)`}</button>
                <button type="button" onClick={handleSell} className="tactile-btn-flat min-h-[38px] bg-[#FEE2E2] text-[#7F1D1D] font-bold">Jual</button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </GameShell>
  );
}
