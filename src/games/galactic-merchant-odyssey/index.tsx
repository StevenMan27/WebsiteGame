import { useCallback, useMemo, useState } from 'react';
import { GameShell } from '../../app/components/GameShell';
import type { SaveSlotBridge } from '../../app/components/SaveSlotModal';
import { estimateSaveBytes, exportSaveCode, importSaveCode } from '../../engine/saveManager';
import { useSound } from '../../engine/useSound';
import { readStorageJson, removeStorageKey, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import { meta } from './meta';
import { FACTIONS, calcJumpFuel, getStarSystem, type StarSystemDef } from './galaxy';
import { SHIP_CLASSES, SHIP_MODULES, STATION_STAGE_COSTS, getShipClass } from './ships';
import {
  COMMODITIES, SAVE_SCHEMA_VERSION, computeMarketQuotes, computeShipStats,
  createInitialMerchantSave, generateContract, validateMerchantSave, type MerchantSaveState,
} from './economy';
import { resolvePirateRound, spawnPirate, type PirateEncounter } from './combat';
import { StarMapCanvas } from './StarMapCanvas';

const SAVE_KEY = 'save_galactic-merchant-odyssey';
type TabId = 'market' | 'ship' | 'station';

export default function GalacticMerchantOdyssey() {
  const sound = useSound();
  const [save, setSave] = useState<MerchantSaveState>(() =>
    readStorageJson<MerchantSaveState | null>(SAVE_KEY, null, validateMerchantSave) ?? createInitialMerchantSave(),
  );
  const [tab, setTab] = useState<TabId>('market');
  const [pirate, setPirate] = useState<PirateEncounter | null>(null);
  const [msg, setMsg] = useState('Pilih sistem bintang untuk memulai perdagangan antarbintang.');
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(() => Date.now());

  const persist = useCallback((next: MerchantSaveState) => {
    setSave(next);
    writeStorageJson(SAVE_KEY, next);
    setLastSavedAt(Date.now());
  }, []);

  const stats = useMemo(() => computeShipStats(save), [save]);
  const currentSys = useMemo(() => getStarSystem(save.systemId), [save.systemId]);
  const quotes = useMemo(() => computeMarketQuotes(save.systemId, save.day), [save.day, save.systemId]);

  const finishJump = useCallback((target: StarSystemDef, nextSave: MerchantSaveState) => {
    let updated = { ...nextSave, systemId: target.id, day: nextSave.day + 1 };
    if (updated.contract && updated.contract.targetSystemId === target.id) {
      const held = updated.cargo[updated.contract.commodityId] ?? 0;
      if (held >= updated.contract.qty) {
        const reward = updated.contract.reward;
        updated = {
          ...updated,
          credits: updated.credits + reward,
          cargo: { ...updated.cargo, [updated.contract.commodityId]: held - updated.contract.qty },
          rep: { ...updated.rep, [target.faction]: Math.min(100, updated.rep[target.faction] + 12) },
          contract: null,
        };
        setMsg(`Kontrak selesai di ${target.name}! +${reward} Kredit & +12 Reputasi.`);
        sound.milestone();
      }
    }
    persist(updated);
  }, [persist, sound]);

  const handleJump = useCallback((target: StarSystemDef) => {
    if (pirate) return;
    const rawFuel = calcJumpFuel(currentSys, target);
    const fuelCost = Math.max(3, Math.round(rawFuel * (1 - stats.fuelDiscount)));
    if (save.fuel < fuelCost) {
      setMsg(`Bahan bakar kurang (butuh ${fuelCost} BBM). Isi BBM atau pakai Derek Darurat.`);
      sound.error();
      return;
    }
    const spent = { ...save, fuel: save.fuel - fuelCost };
    const ambushChance = Math.min(0.45, target.danger * 0.08);
    if (Math.random() < ambushChance) {
      setPirate(spawnPirate(target.danger));
      setSave(spent);
      setMsg(`Bahaya! Bajak laut mencegat di dekat ${target.name}!`);
      sound.error();
      return;
    }
    finishJump(target, spent);
    setMsg(`Mendarat di ${target.name} (-${fuelCost} BBM). Auto-save tersimpan.`);
    sound.click();
  }, [currentSys, finishJump, pirate, save, sound, stats.fuelDiscount]);

  const handlePirateAction = useCallback((action: 'fire' | 'repair' | 'flee') => {
    if (!pirate) return;
    const res = resolvePirateRound(pirate, save.hull, stats.maxHull, stats.atk, action);
    if (res.outcome === 'continue') {
      setPirate(res.nextPirate);
      setSave({ ...save, hull: res.nextHull });
      sound.click();
      return;
    }
    if (res.outcome === 'win') {
      persist({ ...save, hull: res.nextHull, credits: save.credits + pirate.reward, wins: save.wins + 1 });
      setMsg(`${pirate.name} kalah! +${pirate.reward} Kredit.`);
      sound.milestone();
    } else if (res.outcome === 'towed') {
      const fee = Math.round(save.credits * 0.12);
      persist({ ...save, hull: res.nextHull, credits: Math.max(0, save.credits - fee), fuel: Math.max(save.fuel, 25) });
      setMsg(`Derek Darurat menyelamatkan kapal (-${fee} Kredit).`);
      sound.error();
    } else {
      persist({ ...save, hull: res.nextHull });
      setMsg('Berhasil lolos dari kejaran bajak laut!');
      sound.success();
    }
    setPirate(null);
  }, [persist, pirate, save, sound, stats.atk, stats.maxHull]);

  const handleEmergencyTow = useCallback(() => {
    const fee = Math.round(save.credits * 0.1);
    persist({ ...save, systemId: 'sol', fuel: Math.max(stats.maxFuel * 0.5, 30), credits: Math.max(0, save.credits - fee) });
    setMsg(`Derek Darurat menarik kapal ke Sol Prime (-${fee} Kredit).`);
    sound.click();
  }, [persist, save, sound, stats.maxFuel]);

  const handleTrade = useCallback((comId: string, price: number, delta: number) => {
    const held = save.cargo[comId] ?? 0;
    const comName = COMMODITIES.find((c) => c.id === comId)?.name ?? comId;
    if (delta > 0) {
      if (save.credits < price || stats.cargoUsed >= stats.cargoCap) { sound.error(); return; }
      persist({ ...save, credits: save.credits - price, cargo: { ...save.cargo, [comId]: held + 1 } });
      setMsg(`Beli 1 ${comName} seharga -${price} Kredit.`);
      sound.click();
    } else {
      if (held <= 0) return;
      persist({ ...save, credits: save.credits + price, cargo: { ...save.cargo, [comId]: held - 1 } });
      setMsg(`Jual 1 ${comName} seharga +${price} Kredit.`);
      sound.success();
    }
  }, [persist, save, sound, stats.cargoCap, stats.cargoUsed]);

  const handleReset = useCallback(() => {
    const fresh = createInitialMerchantSave();
    removeStorageKey(SAVE_KEY);
    persist(fresh); setPirate(null); setMsg('Ekspedisi dagang baru dimulai di Sol Prime.'); sound.click();
  }, [persist, sound]);

  const saveBridge = useMemo<SaveSlotBridge>(() => ({
    schemaVersion: SAVE_SCHEMA_VERSION,
    lastSavedAt,
    byteSize: estimateSaveBytes(meta.slug, SAVE_SCHEMA_VERSION, save),
    exportCode: () => exportSaveCode(meta.slug, SAVE_SCHEMA_VERSION, save),
    importCode: (code: string) => {
      const res = importSaveCode(code, meta.slug, SAVE_SCHEMA_VERSION, validateMerchantSave);
      if (!res.ok) return { ok: false, error: res.reason };
      persist(res.data); setPirate(null); return { ok: true };
    },
    resetSave: handleReset,
  }), [handleReset, lastSavedAt, persist, save]);

  const nextStationCost = STATION_STAGE_COSTS[save.stationStage];
  const hud = (
    <>
      <span aria-live="polite" aria-atomic="true" className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEF3C7] text-[#92400E] font-bold">{save.credits} Cr</span>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] font-bold">BBM {Math.floor(save.fuel)}/{stats.maxFuel}</span>
      <span className="hidden sm:inline px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">Hull {save.hull}/{stats.maxHull}</span>
    </>
  );

  return (
    <GameShell meta={meta} hud={hud} saveBridge={saveBridge} onReset={handleReset}>
      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-4 items-start">
        <div className="flex flex-col gap-2.5">
          <StarMapCanvas currentSystemId={save.systemId} contractSystemId={save.contract?.targetSystemId ?? null} fuel={save.fuel} fuelDiscount={stats.fuelDiscount} onJump={handleJump} />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span role="status" aria-live="polite" className="font-semibold text-[var(--text-secondary)]">{msg}</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={() => { if (save.credits >= 25 && save.fuel < stats.maxFuel) { persist({ ...save, credits: save.credits - 25, fuel: Math.min(stats.maxFuel, save.fuel + 25) }); sound.click(); } }} className="tactile-btn-flat touch-manipulation min-h-[44px] px-2.5 bg-[var(--bg-subtle)] font-bold">+25 BBM (25 Cr)</button>
              <button type="button" onClick={() => { if (save.credits >= 30 && save.hull < stats.maxHull) { persist({ ...save, credits: save.credits - 30, hull: stats.maxHull }); sound.success(); } }} className="tactile-btn-flat touch-manipulation min-h-[44px] px-2.5 bg-[var(--bg-subtle)] font-bold">Repair (30 Cr)</button>
              <button type="button" onClick={handleEmergencyTow} className="tactile-btn-flat touch-manipulation min-h-[44px] px-2.5 bg-[#FEE2E2] text-[#7F1D1D] font-bold">Derek Darurat</button>
            </div>
          </div>
          {pirate && (
            <div className="tactile-card p-4 bg-[#FEF2F2] text-[#7F1D1D] flex flex-col gap-2.5" role="region" aria-label="Duel bajak laut">
              <div className="flex justify-between font-bold text-sm"><span>Duel: {pirate.name}</span><span className="font-mono">HP {pirate.hp}/{pirate.maxHp}</span></div>
              <p className="text-xs font-semibold" aria-live="polite">{pirate.log}</p>
              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => handlePirateAction('fire')} className="tactile-btn touch-manipulation min-h-[44px] bg-[#DC2626] text-white text-xs font-bold">Tembak ({stats.atk})</button>
                <button type="button" onClick={() => handlePirateAction('repair')} className="tactile-btn-flat touch-manipulation min-h-[44px] bg-white text-[#0F172A] text-xs font-bold">Perisai</button>
                <button type="button" onClick={() => handlePirateAction('flee')} className="tactile-btn-flat touch-manipulation min-h-[44px] bg-white text-[#0F172A] text-xs font-bold">Kabur</button>
              </div>
            </div>
          )}
        </div>

        <section className="tactile-card p-4 flex flex-col gap-3">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Menu stasiun">
            {([['market', `Pasar (${stats.cargoUsed}/${stats.cargoCap})`], ['ship', `Kapal (${getShipClass(save.shipId).name})`], ['station', `Stasiun (${save.stationStage}/5)`]] as const).map(([id, lbl]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`tactile-btn-flat touch-manipulation min-h-[44px] px-3 text-xs font-bold whitespace-nowrap ${tab === id ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg-subtle)]'}`}>{lbl}</button>
            ))}
          </div>

          {tab === 'market' && (
            <div className="flex flex-col gap-2">
              {!save.contract ? (
                <button type="button" onClick={() => { persist({ ...save, contract: generateContract(save.systemId, save.day) }); sound.click(); }} className="tactile-btn-flat touch-manipulation min-h-[44px] px-3 bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] text-xs font-bold">Ambil Kontrak Pengiriman</button>
              ) : (
                <div className="p-2 rounded border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] text-xs font-semibold">
                  Kontrak: kirim {save.contract.qty} {COMMODITIES.find((c) => c.id === save.contract?.commodityId)?.name} ke {getStarSystem(save.contract.targetSystemId).name} ({save.contract.reward} Cr)
                </div>
              )}
              <div className="max-h-[380px] overflow-y-auto space-y-1.5 pr-1">
                {quotes.map((q) => {
                  const def = COMMODITIES.find((c) => c.id === q.id);
                  if (!def) return null;
                  const held = save.cargo[q.id] ?? 0;
                  return (
                    <div key={q.id} className="rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2.5 py-2 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-bold truncate">{def.name} <span className="font-mono text-[10px] text-[var(--text-secondary)]">({held})</span></div>
                        <div className={`font-mono text-[11px] font-bold ${q.trend === 'down' ? 'text-[#15803D]' : q.trend === 'up' ? 'text-[var(--status-danger)]' : ''}`}>
                          {q.price} Cr
                          {q.trend === 'down' && <span className="ml-1"><span aria-hidden="true">↓</span> - Murah</span>}
                          {q.trend === 'up' && <span className="ml-1"><span aria-hidden="true">↑</span> + Mahal</span>}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button type="button" disabled={save.credits < q.price || stats.cargoUsed >= stats.cargoCap} onClick={() => handleTrade(q.id, q.price, 1)} className="tactile-btn-flat touch-manipulation min-h-[44px] px-2.5 bg-[var(--accent)] text-[var(--accent-ink)] font-bold disabled:opacity-35">Beli</button>
                        <button type="button" disabled={held <= 0} onClick={() => handleTrade(q.id, q.price, -1)} className="tactile-btn-flat touch-manipulation min-h-[44px] px-2.5 bg-[#16A34A] text-white font-bold disabled:opacity-35">Jual</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'ship' && (
            <div className="max-h-[420px] overflow-y-auto flex flex-col gap-2 pr-1 text-xs">
              {SHIP_CLASSES.map((sc) => {
                const owned = save.shipId === sc.id;
                return (
                  <div key={sc.id} className="rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5 flex items-center justify-between gap-2">
                    <div><div className="font-bold">{sc.name}</div><div className="font-mono text-[10px] text-[var(--text-secondary)]">Kargo {sc.cargo} · BBM {sc.maxFuel} · Hull {sc.maxHull} · ATK {sc.atk}</div></div>
                    <button type="button" disabled={owned || save.credits < sc.cost} onClick={() => { persist({ ...save, credits: save.credits - sc.cost, shipId: sc.id, hull: sc.maxHull, fuel: sc.maxFuel }); sound.milestone(); }} className="tactile-btn-flat touch-manipulation min-h-[44px] px-2.5 bg-[var(--accent)] text-[var(--accent-ink)] font-bold disabled:opacity-40">{owned ? 'Aktif' : `${sc.cost} Cr`}</button>
                  </div>
                );
              })}
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] pt-1">Modul (15)</h3>
              {SHIP_MODULES.map((m) => {
                const owned = save.modules.includes(m.id);
                return (
                  <div key={m.id} className="rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-2 flex items-center justify-between gap-2">
                    <div><div className="font-bold">{m.name}</div><div className="text-[10px] text-[var(--text-secondary)]">{m.desc}</div></div>
                    <button type="button" disabled={owned || save.credits < m.cost} onClick={() => { persist({ ...save, credits: save.credits - m.cost, modules: [...save.modules, m.id] }); sound.success(); }} className="tactile-btn-flat touch-manipulation min-h-[44px] px-2.5 bg-[var(--bg-subtle)] font-bold disabled:opacity-40">{owned ? 'OK' : `${m.cost} Cr`}</button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'station' && (
            <div className="flex flex-col gap-3 text-sm">
              <p className="text-xs text-[var(--text-secondary)]">Bangun 5 tahap <strong>Stasiun Dagang Galaksi</strong> untuk menguasai jalur perdagangan antarbintang.</p>
              <div className="h-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] overflow-hidden" role="progressbar" aria-label="Tahap stasiun" aria-valuemin={0} aria-valuemax={5} aria-valuenow={save.stationStage}>
                <div className="h-full bg-[#FACC15] origin-left transition-transform duration-300 ease-[var(--ease-out-expo)] motion-reduce:transition-none" style={{ transform: `scaleX(${save.stationStage / 5})` }} />
              </div>
              {nextStationCost !== undefined ? (
                <button type="button" disabled={save.credits < nextStationCost} onClick={() => {
                  const stage = save.stationStage + 1;
                  persist({ ...save, credits: save.credits - nextStationCost, stationStage: stage });
                  updateBestScore(meta.slug, stage, { mode: 'higher', label: `Tahap ${stage}/5` });
                  sound.milestone();
                  setMsg(stage === 5 ? 'VICTORY! Stasiun Dagang Galaksi selesai dibangun!' : `Tahap ${stage}/5 Stasiun selesai!`);
                }} className="tactile-btn touch-manipulation min-h-[44px] px-4 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold disabled:opacity-40">Bangun Tahap {save.stationStage + 1}/5 ({nextStationCost} Cr)</button>
              ) : (
                <div className="p-3 rounded-[8px] border border-[var(--border-strong)] bg-[#DCFCE7] text-[#14532D] font-bold text-center text-xs" role="status">VICTORY! Stasiun Dagang Galaksi beroperasi penuh!</div>
              )}
              <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                {FACTIONS.map((f) => (
                  <div key={f.id} className="p-2 rounded border border-[var(--border-strong)] bg-[var(--bg-subtle)] flex justify-between">
                    <span className="truncate">{f.name.split(' ')[0]}</span><strong>{save.rep[f.id]}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </GameShell>
  );
}
