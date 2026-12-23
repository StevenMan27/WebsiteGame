import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { GameShell } from '../../app/components/GameShell';
import type { SaveSlotBridge } from '../../app/components/SaveSlotModal';
import { estimateSaveBytes, exportSaveCode, importSaveCode } from '../../engine/saveManager';
import { useSound } from '../../engine/useSound';
import { readStorageJson, removeStorageKey, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import { meta } from './meta';
import type { HeroClassId, MetaUpgradeDef } from './data';
import {
  MAP_W, generateDungeonFloor, inBounds, isWalkable, tileIdx, updateVisibility,
  type DungeonFloor, type Point,
} from './dungeonGen';
import {
  SAVE_SCHEMA_VERSION, applyXpGain, computeHeroStats, createInitialRogueSave,
  getClassSkills, getHeroClass, getMetaUpgradeCost, isBetterLoot, pickFloorLoot,
  resolveHit, startNewRun, stepEnemyAi, tickCooldowns, validateRogueSave,
  type RogueSaveState,
} from './combat';
import { DungeonCanvas, type FloatingPopup } from './DungeonCanvas';
import { DungeonHudPanel } from './DungeonHudPanel';
import { VillageHub } from './VillageHub';

const SAVE_KEY = 'save_abyssal-rogue-crawler';

export default function AbyssalRogueCrawler() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();

  const [save, setSave] = useState<RogueSaveState>(() =>
    readStorageJson<RogueSaveState | null>(SAVE_KEY, null, validateRogueSave) ?? createInitialRogueSave(),
  );
  const [floor, setFloor] = useState<DungeonFloor>(() =>
    generateDungeonFloor(save.runActive ? save.floor : 1, save.runSeed),
  );
  const [playerPos, setPlayerPos] = useState<Point>(() => floor.spawn);
  const [logs, setLogs] = useState<string[]>(['Selamat datang di Abyssal Dungeon.']);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [shakeUntil, setShakeUntil] = useState(0);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(() => Date.now());
  const popupIdRef = useRef(1);
  const saveRef = useRef(save);
  saveRef.current = save;

  const persist = useCallback((next: RogueSaveState) => {
    setSave(next); writeStorageJson(SAVE_KEY, next); setLastSavedAt(Date.now());
  }, []);
  const pushLog = useCallback((line: string) => setLogs((prev) => [line, ...prev].slice(0, 6)), []);
  const spawnPopup = useCallback((x: number, y: number, text: string, color: string) => {
    const id = popupIdRef.current++;
    setPopups((prev) => [...prev.slice(-10), { id, x, y, text, color, bornAt: performance.now() }]);
  }, []);

  const stats = useMemo(() => computeHeroStats(save), [save]);
  const clsDef = useMemo(() => getHeroClass(save.selectedClass), [save.selectedClass]);
  const skills = useMemo(() => getClassSkills(save.selectedClass), [save.selectedClass]);

  const enterFloor = useCallback((targetFloor: number, baseSave: RogueSaveState) => {
    const fl = generateDungeonFloor(targetFloor, baseSave.runSeed);
    const synced = updateVisibility(fl, fl.spawn, computeHeroStats(baseSave).vision);
    const updated: RogueSaveState = { ...baseSave, floor: targetFloor, bestFloor: Math.max(baseSave.bestFloor, targetFloor), guardBonus: 0 };
    setFloor(synced); setPlayerPos(fl.spawn); persist(updated);
    updateBestScore(meta.slug, updated.bestFloor, { mode: 'higher', label: `Lt. ${updated.bestFloor}` });
    pushLog(targetFloor % 10 === 0 ? `Boss muncul di Lantai ${targetFloor}!` : `Memasuki Lantai ${targetFloor}.`);
  }, [persist, pushLog]);

  const handleEnemyDeath = useCallback((enemy: DungeonFloor['enemies'][number], curSave: RogueSaveState): RogueSaveState => {
    const gainedGold = Math.round(enemy.gold * computeHeroStats(curSave).goldMult);
    const xpRes = applyXpGain({ ...curSave, gold: curSave.gold + gainedGold, soulShards: curSave.soulShards + enemy.shards }, enemy.xp);
    let next = xpRes.next;
    if (enemy.boss && curSave.floor === 50) {
      next = { ...next, clears: next.clears + 1 };
      pushLog('VICTORY! Penguasa Abyssal tumbang! Lanjut ke Abyss+ Endless.'); sound.milestone();
    } else {
      pushLog(`${enemy.name} kalah (+${gainedGold}g, +${enemy.shards} Shard${xpRes.leveledUp ? ', LEVEL UP!' : ''})`);
      if (xpRes.leveledUp) sound.milestone();
    }
    return next;
  }, [pushLog, sound]);

  const finishPlayerTurn = useCallback((nextFloor: DungeonFloor, nextPos: Point, curSave: RogueSaveState) => {
    const heroStats = computeHeroStats(curSave);
    const ai = stepEnemyAi(nextFloor, nextPos, heroStats.def);
    let nextHp = curSave.hp - ai.totalDmg;
    for (const msg of ai.logs) pushLog(msg);
    if (ai.totalDmg > 0) {
      spawnPopup(nextPos.x, nextPos.y, `-${ai.totalDmg}`, '#F87171');
      if (ai.bossHit && !reducedMotion) setShakeUntil(performance.now() + 200);
      sound.error();
    }
    const visFloor = updateVisibility({ ...nextFloor, enemies: ai.nextEnemies }, nextPos, heroStats.vision);
    setFloor(visFloor);
    setPlayerPos(nextPos);
    const ticked: RogueSaveState = { ...curSave, cooldowns: tickCooldowns(curSave.cooldowns) };
    if (nextHp <= 0) {
      pushLog('Gugur! Soul Shards aman. Kembali ke Desa Abyss.');
      persist({ ...ticked, runActive: false, hp: heroStats.maxHp, guardBonus: 0 });
      return;
    }
    setSave({ ...ticked, hp: nextHp });
  }, [persist, pushLog, reducedMotion, sound, spawnPopup]);

  const moveOrAttack = useCallback((dx: number, dy: number) => {
    const curSave = saveRef.current;
    if (!curSave.runActive) return;
    const nx = playerPos.x + dx;
    const ny = playerPos.y + dy;
    if (!inBounds(nx, ny)) return;

    const enemy = floor.enemies.find((e) => e.x === nx && e.y === ny);
    if (enemy) {
      const hit = resolveHit(stats.atk, enemy.def, stats.crit);
      const remHp = enemy.hp - hit.dmg;
      sound.click();
      spawnPopup(enemy.x, enemy.y, hit.isCrit ? `CRIT ${hit.dmg}!` : `-${hit.dmg}`, hit.isCrit ? '#FACC15' : '#FFFFFF');
      let nextSave = curSave;
      const nextEnemies = remHp <= 0
        ? floor.enemies.filter((e) => e.uid !== enemy.uid)
        : floor.enemies.map((e) => (e.uid === enemy.uid ? { ...e, hp: remHp, hitFlashUntil: performance.now() + 90 } : e));
      if (remHp <= 0) nextSave = handleEnemyDeath(enemy, curSave);
      else pushLog(`Menyerang ${enemy.name} (-${hit.dmg} HP).`);
      finishPlayerTurn({ ...floor, enemies: nextEnemies }, playerPos, nextSave);
      return;
    }

    const tile = floor.tiles[ny * MAP_W + nx];
    if (!isWalkable(tile)) return;
    const tiles = [...floor.tiles];
    let nextSave = curSave;
    if (tile === 'stairs') { sound.milestone(); enterFloor(curSave.floor + 1, curSave); return; }
    if (tile === 'chest') {
      tiles[tileIdx(nx, ny)] = 'floor';
      const loot = pickFloorLoot(curSave.floor);
      if (isBetterLoot(loot, curSave.equipped[loot.slot])) {
        nextSave = { ...curSave, equipped: { ...curSave.equipped, [loot.slot]: loot.id } }; pushLog(`Peti: ${loot.name} dipasang!`);
      } else {
        nextSave = { ...curSave, gold: curSave.gold + loot.cost }; pushLog(`Peti: ${loot.name} dijual (+${loot.cost}g).`);
      }
      sound.success();
    } else if (tile === 'shrine') {
      tiles[tileIdx(nx, ny)] = 'floor';
      const heal = Math.round(stats.maxHp * 0.5);
      nextSave = { ...curSave, hp: Math.min(stats.maxHp, curSave.hp + heal) };
      spawnPopup(nx, ny, `+${heal} HP`, '#4ADE80'); pushLog(`Shrine memulihkan +${heal} HP.`); sound.success();
    } else if (tile === 'merchant') {
      tiles[tileIdx(nx, ny)] = 'floor';
      if (curSave.gold >= 25) {
        nextSave = { ...curSave, gold: curSave.gold - 25, potions: curSave.potions + 1 };
        pushLog('Pedagang: membeli 1 Potion (-25g).'); sound.success();
      } else pushLog('Pedagang: butuh 25g untuk Potion.');
    }
    finishPlayerTurn({ ...floor, tiles }, { x: nx, y: ny }, nextSave);
  }, [enterFloor, finishPlayerTurn, floor, handleEnemyDeath, playerPos, pushLog, sound, spawnPopup, stats]);

  const useSkill = useCallback((idx: number) => {
    const curSave = saveRef.current;
    const sk = skills[idx];
    if (!curSave.runActive || !sk || (curSave.cooldowns[sk.id] ?? 0) > 0) return;
    let nextSave: RogueSaveState = { ...curSave, cooldowns: { ...curSave.cooldowns, [sk.id]: sk.cooldown } };
    let nextEnemies = [...floor.enemies];
    if (sk.healPct) {
      const heal = Math.round(stats.maxHp * sk.healPct);
      nextSave.hp = Math.min(stats.maxHp, nextSave.hp + heal);
      spawnPopup(playerPos.x, playerPos.y, `+${heal}`, '#4ADE80');
    }
    if (sk.shieldDef) nextSave.guardBonus = Math.max(nextSave.guardBonus, sk.shieldDef);
    if (sk.mult > 0) {
      let hitAny = false;
      const survivors: DungeonFloor['enemies'] = [];
      for (const e of nextEnemies) {
        const dist = Math.abs(e.x - playerPos.x) + Math.abs(e.y - playerPos.y);
        if (dist <= sk.range && floor.visible[tileIdx(e.x, e.y)]) {
          hitAny = true;
          const hit = resolveHit(stats.atk, e.def, stats.crit, sk.mult);
          spawnPopup(e.x, e.y, `${hit.dmg}!`, '#38BDF8');
          if (e.hp - hit.dmg <= 0) nextSave = handleEnemyDeath(e, nextSave);
          else survivors.push({ ...e, hp: e.hp - hit.dmg, hitFlashUntil: performance.now() + 90 });
        } else {
          survivors.push(e);
        }
      }
      nextEnemies = survivors;
      pushLog(hitAny ? `${sk.name} menghantam musuh!` : `${sk.name}: tidak ada target dalam jarak ${sk.range}.`);
    } else {
      pushLog(`${sk.name} aktif!`);
    }
    sound.success();
    finishPlayerTurn({ ...floor, enemies: nextEnemies }, playerPos, nextSave);
  }, [finishPlayerTurn, floor, handleEnemyDeath, playerPos, pushLog, skills, sound, spawnPopup, stats]);

  const usePotion = useCallback(() => {
    const curSave = saveRef.current;
    if (!curSave.runActive || curSave.potions <= 0 || curSave.hp >= stats.maxHp) return;
    const heal = Math.round(stats.maxHp * 0.45);
    spawnPopup(playerPos.x, playerPos.y, `+${heal} HP`, '#4ADE80');
    sound.success();
    pushLog(`Potion diminum (+${heal} HP).`);
    finishPlayerTurn(floor, playerPos, { ...curSave, potions: curSave.potions - 1, hp: Math.min(stats.maxHp, curSave.hp + heal) });
  }, [finishPlayerTurn, floor, playerPos, pushLog, sound, spawnPopup, stats.maxHp]);

  useEffect(() => {
    if (!save.runActive) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); moveOrAttack(0, -1); }
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { e.preventDefault(); moveOrAttack(0, 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); moveOrAttack(-1, 0); }
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); moveOrAttack(1, 0); }
      else if (e.key === 'p' || e.key === 'P') { e.preventDefault(); usePotion(); }
      else if (['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); useSkill(Number(e.key) - 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moveOrAttack, save.runActive, usePotion, useSkill]);

  const handleBuyMeta = useCallback((def: MetaUpgradeDef) => {
    setSave((prev) => {
      const lvl = prev.metaLevels[def.id];
      const cost = getMetaUpgradeCost(def, lvl);
      if (lvl >= def.maxLevel || prev.soulShards < cost) return prev;
      sound.milestone();
      const next: RogueSaveState = { ...prev, soulShards: prev.soulShards - cost, metaLevels: { ...prev.metaLevels, [def.id]: lvl + 1 } };
      writeStorageJson(SAVE_KEY, next);
      setLastSavedAt(Date.now());
      return next;
    });
  }, [sound]);

  const handleEnterDungeon = useCallback(() => {
    const started = startNewRun(saveRef.current, saveRef.current.selectedClass);
    sound.milestone();
    enterFloor(1, started);
  }, [enterFloor, sound]);

  const handleResetAll = useCallback(() => {
    const fresh = createInitialRogueSave();
    removeStorageKey(SAVE_KEY);
    persist(fresh);
    sound.click();
  }, [persist, sound]);

  const saveBridge = useMemo<SaveSlotBridge>(() => ({
    schemaVersion: SAVE_SCHEMA_VERSION,
    lastSavedAt,
    byteSize: estimateSaveBytes(meta.slug, SAVE_SCHEMA_VERSION, save),
    exportCode: () => exportSaveCode(meta.slug, SAVE_SCHEMA_VERSION, save),
    importCode: (code: string) => {
      const res = importSaveCode(code, meta.slug, SAVE_SCHEMA_VERSION, validateRogueSave);
      if (!res.ok) return { ok: false, error: res.reason };
      persist(res.data);
      const fl = generateDungeonFloor(res.data.floor, res.data.runSeed);
      setFloor(updateVisibility(fl, fl.spawn, computeHeroStats(res.data).vision));
      setPlayerPos(fl.spawn);
      return { ok: true };
    },
    resetSave: handleResetAll,
  }), [handleResetAll, lastSavedAt, persist, save]);

  const hud = (
    <>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] font-bold">{save.runActive ? `Lt.${save.floor}` : 'Desa'}</span>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEE2E2] text-[#7F1D1D] font-bold">HP {save.hp}/{stats.maxHp}</span>
      <span className="hidden sm:inline px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">{save.soulShards} Shards</span>
      <span role="status" aria-live="polite" className="sr-only">
        {save.runActive
          ? `Lantai ${save.floor}, HP ${save.hp} dari ${stats.maxHp}. ${logs[0] ?? ''}`
          : `Di Desa, ${save.soulShards} Soul Shards.`}
      </span>
    </>
  );

  return (
    <GameShell meta={meta} hud={hud} saveBridge={saveBridge} onReset={() => persist({ ...save, runActive: false })}>
      {!save.runActive ? (
        <VillageHub save={save} onSelectClass={(id: HeroClassId) => persist({ ...save, selectedClass: id })} onBuyMeta={handleBuyMeta} onEnterDungeon={handleEnterDungeon} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 items-start">
          <DungeonCanvas floor={floor} playerPos={playerPos} playerColor={clsDef.color} popups={popups} shakeUntil={shakeUntil} reducedMotion={reducedMotion} />
          <DungeonHudPanel save={save} stats={stats} clsDef={clsDef} skills={skills} logs={logs} onMove={moveOrAttack} onUseSkill={useSkill} onUsePotion={usePotion} />
        </div>
      )}
    </GameShell>
  );
}
