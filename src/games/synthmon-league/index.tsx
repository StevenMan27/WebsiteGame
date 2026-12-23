import { useCallback, useMemo, useState } from 'react';
import { GameShell } from '../../app/components/GameShell';
import type { SaveSlotBridge } from '../../app/components/SaveSlotModal';
import { estimateSaveBytes, exportSaveCode, importSaveCode } from '../../engine/saveManager';
import { readStorageJson, removeStorageKey, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import {
  calcCaptureChance, calcDamage, createEmptySave, createSynthUnit, grantXp, healTeam,
  MAX_TEAM_SIZE, SAVE_SCHEMA_VERSION, validateSynthSave,
  type SynthSaveState, type SynthUnit,
} from './battleEngine';
import { meta } from './meta';
import { ELEMENT_META, getSpecies, SPECIES_LIST, type MoveDef } from './monsters';
import { MonsterSvg } from './MonsterSvg';
import { SynthBattleView, type ActiveBattle } from './SynthBattleView';
import { SynthTabs } from './SynthTabs';
import { BIOMES, CORE_TIERS, STARTER_DEX_IDS, type BiomeDef, type GymLeaderDef } from './worldData';

type TabId = 'explore' | 'team' | 'gym' | 'dex';
const SAVE_KEY = 'save_synthmon-league';

export default function SynthMonLeagueGame() {
  const [save, setSave] = useState<SynthSaveState>(() => {
    const raw = readStorageJson<unknown>(SAVE_KEY, null);
    return (raw ? validateSynthSave(raw) : null) ?? createEmptySave();
  });
  const [tab, setTab] = useState<TabId>('explore');
  const [battle, setBattle] = useState<ActiveBattle | null>(null);
  const [log, setLog] = useState('Pilih bioma untuk bertarung & menangkap SynthMon liar!');
  const [lastSavedAt, setLastSavedAt] = useState<number>(() => Date.now());

  const persist = useCallback((next: SynthSaveState): void => {
    writeStorageJson(SAVE_KEY, next);
    setLastSavedAt(Date.now());
    updateBestScore(meta.slug, next.dexCaught.length);
  }, []);

  const chooseStarter = useCallback((dexId: number): void => {
    const next: SynthSaveState = { ...createEmptySave(), started: true, team: [createSynthUnit(dexId, 5)], dexCaught: [dexId] };
    setSave(next);
    persist(next);
    setLog(`Kamu memilih ${getSpecies(dexId).name}! Jelajahi bioma untuk menambah tim.`);
  }, [persist]);

  const ensureReadyIndex = useCallback((): number | null => {
    const idx = save.team.findIndex((u) => u.hp > 0);
    if (idx >= 0) return idx;
    const healed = { ...save, team: healTeam(save.team) };
    setSave(healed);
    persist(healed);
    setLog('Tim otomatis dipulihkan penuh di Pusat Medis!');
    return null;
  }, [persist, save]);

  const startWildBattle = useCallback((biome: BiomeDef): void => {
    const firstAlive = ensureReadyIndex();
    if (firstAlive === null) return;
    const dexId = biome.wildDexIds[Math.floor(Math.random() * biome.wildDexIds.length)] ?? 1;
    const lvl = biome.minLevel + Math.floor(Math.random() * (biome.maxLevel - biome.minLevel + 1));
    setBattle({ kind: 'wild', enemies: [createSynthUnit(dexId, lvl)], activeEnemyIdx: 0, activePlayerIdx: firstAlive, bgColor: biome.bgColor });
    setLog(`SynthMon liar ${getSpecies(dexId).name} Lv.${lvl} muncul di ${biome.name}!`);
  }, [ensureReadyIndex]);

  const startGymBattle = useCallback((leader: GymLeaderDef): void => {
    const firstAlive = ensureReadyIndex();
    if (firstAlive === null) return;
    const enemies = leader.teamDexIds.map((d, i) => createSynthUnit(d, leader.level + i));
    setTab('explore');
    setBattle({ kind: 'gym', leader, enemies, activeEnemyIdx: 0, activePlayerIdx: firstAlive, bgColor: '#F1F5F9' });
    setLog(`Duel melawan ${leader.name} (${leader.title}) dimulai!`);
  }, [ensureReadyIndex]);

  const finishVictory = useCallback((curSave: SynthSaveState, b: ActiveBattle, xpGain: number): void => {
    const team = curSave.team.map((u, i) => {
      if (i !== b.activePlayerIdx) return u;
      const res = grantXp(u, xpGain);
      if (res.evolvedTo) setLog(`Luar biasa! ${getSpecies(u.dexId).name} berevolusi menjadi ${res.evolvedTo}!`);
      return res.unit;
    });
    let reward = 35 + (b.enemies[0]?.level ?? 1) * 12;
    let badges = curSave.badges;
    let championDefeated = curSave.championDefeated;
    if (b.kind === 'gym' && b.leader) {
      reward = b.leader.reward;
      if (b.leader.id === 9) championDefeated = true;
      else if (!badges.includes(b.leader.id)) badges = [...badges, b.leader.id];
      setLog(`Menang melawan ${b.leader.name}! Hadiah +${reward} cr & ${b.leader.badge}!`);
    } else {
      setLog(`Menang! +${xpGain} XP & +${reward} cr.`);
    }
    const next: SynthSaveState = { ...curSave, team, credits: curSave.credits + reward, badges, championDefeated };
    setSave(next);
    persist(next);
    setBattle(null);
  }, [persist]);

  const handlePlayerMove = useCallback((move: MoveDef): void => {
    if (!battle) return;
    const pUnit = save.team[battle.activePlayerIdx];
    const eUnit = battle.enemies[battle.activeEnemyIdx];
    if (!pUnit || !eUnit) return;
    const pAtk = calcDamage(pUnit, eUnit, move);
    const eHp = Math.max(0, eUnit.hp - pAtk.dmg);
    const enemies = battle.enemies.map((e, i) => (i === battle.activeEnemyIdx ? { ...e, hp: eHp } : e));
    const eff = pAtk.mult > 1 ? ' (Efektif!)' : pAtk.mult < 1 ? ' (Kurang efektif)' : '';
    if (eHp <= 0) {
      if (battle.activeEnemyIdx + 1 < enemies.length) {
        setBattle({ ...battle, enemies, activeEnemyIdx: battle.activeEnemyIdx + 1 });
        setLog(`${move.name} memberi ${pAtk.dmg} dmg${eff}. Lawan menurunkan SynthMon berikutnya!`);
        return;
      }
      finishVictory(save, { ...battle, enemies }, 28 + eUnit.level * 12);
      return;
    }
    const eSp = getSpecies(eUnit.dexId);
    const eMove = eSp.moves[Math.min(eSp.moves.length - 1, Math.floor(eUnit.level / 8))] ?? eSp.moves[0];
    const eAtk = eMove ? calcDamage(eUnit, pUnit, eMove) : { dmg: 5, mult: 1 };
    const pHp = Math.max(0, pUnit.hp - eAtk.dmg);
    const team = save.team.map((u, i) => (i === battle.activePlayerIdx ? { ...u, hp: pHp } : u));
    if (pHp <= 0) {
      const nextAlive = team.findIndex((u) => u.hp > 0);
      if (nextAlive < 0) {
        const recovered = { ...save, team: healTeam(team) };
        setSave(recovered);
        persist(recovered);
        setBattle(null);
        setLog('Seluruh tim pingsan - otomatis pulih penuh di Pusat Medis (tanpa kehilangan monster).');
        return;
      }
      const ns = { ...save, team };
      setSave(ns); persist(ns);
      setBattle({ ...battle, enemies, activePlayerIdx: nextAlive });
      setLog(`${getSpecies(pUnit.dexId).name} pingsan! Beralih ke ${getSpecies(team[nextAlive]?.dexId ?? 1).name}.`);
      return;
    }
    const ns = { ...save, team };
    setSave(ns); persist(ns);
    setBattle({ ...battle, enemies });
    setLog(`${move.name} -> ${pAtk.dmg}${eff} · Balasan lawan -${eAtk.dmg} HP.`);
  }, [battle, finishVictory, persist, save]);

  const handleThrowCore = useCallback((tier: 1 | 2 | 3): void => {
    if (!battle || battle.kind !== 'wild' || save.cores[tier] <= 0) return;
    const eUnit = battle.enemies[battle.activeEnemyIdx];
    const pUnit = save.team[battle.activePlayerIdx];
    if (!eUnit || !pUnit) return;
    const chance = calcCaptureChance(eUnit, tier);
    const cores = { ...save.cores, [tier]: save.cores[tier] - 1 };
    if (Math.random() <= chance) {
      const caught: SynthUnit = { ...eUnit, hp: eUnit.maxHp };
      const toTeam = save.team.length < MAX_TEAM_SIZE;
      const dexCaught = save.dexCaught.includes(eUnit.dexId) ? save.dexCaught : [...save.dexCaught, eUnit.dexId];
      const next: SynthSaveState = { ...save, cores, team: toTeam ? [...save.team, caught] : save.team, box: toTeam ? save.box : [...save.box, caught], dexCaught };
      setSave(next); persist(next); setBattle(null);
      setLog(`Tertangkap! ${getSpecies(eUnit.dexId).name} masuk ke ${toTeam ? 'Tim Aktif' : 'Kotak PC'}!`);
      return;
    }
    const eMove = getSpecies(eUnit.dexId).moves[0];
    const eAtk = eMove ? calcDamage(eUnit, pUnit, eMove) : { dmg: 5, mult: 1 };
    const team = save.team.map((u, i) => (i === battle.activePlayerIdx ? { ...u, hp: Math.max(0, u.hp - eAtk.dmg) } : u));
    const wiped = team.every((u) => u.hp <= 0);
    const next = { ...save, cores, team: wiped ? healTeam(team) : team };
    setSave(next); persist(next);
    if (wiped) { setBattle(null); setLog('Core gagal & tim pingsan - otomatis pulih di Pusat Medis.'); }
    else setLog(`Lepas! Peluang tadi ${Math.round(chance * 100)}%. Lawan membalas -${eAtk.dmg} HP.`);
  }, [battle, persist, save]);

  const handleReset = useCallback((): void => {
    removeStorageKey(SAVE_KEY);
    setSave(createEmptySave());
    setBattle(null);
    setLog('Mulai ulang petualangan SynthMon!');
  }, []);

  const saveBridge = useMemo<SaveSlotBridge>(() => ({
    schemaVersion: SAVE_SCHEMA_VERSION,
    lastSavedAt,
    byteSize: estimateSaveBytes(meta.slug, SAVE_SCHEMA_VERSION, save),
    exportCode: () => exportSaveCode(meta.slug, SAVE_SCHEMA_VERSION, save),
    importCode: (code: string) => {
      const res = importSaveCode(code, meta.slug, SAVE_SCHEMA_VERSION, validateSynthSave);
      if (!res.ok) return { ok: false, message: res.reason };
      setSave(res.data); persist(res.data); setBattle(null);
      return { ok: true, message: 'Save SynthMon berhasil dipulihkan.' };
    },
    resetSave: handleReset,
  }), [handleReset, lastSavedAt, persist, save]);

  const hud = (
    <div className="flex items-center gap-2 text-xs font-extrabold tabular-nums">
      <span className="px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#DCFCE7] text-[#14532D]">Dex {save.dexCaught.length}/{SPECIES_LIST.length}</span>
      <span className="px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#EDE9FE] text-[#5B21B6]">Lencana {save.badges.length}/8</span>
      <span className="px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEF3C7] text-[#92400E]">{save.credits} cr</span>
    </div>
  );

  if (!save.started) {
    return (
      <GameShell meta={meta} hud={hud} onReset={handleReset} saveBridge={saveBridge}>
        <div className="max-w-3xl mx-auto px-4 py-8 flex flex-col items-center gap-5 text-center">
          <h2 className="text-2xl font-black">Pilih SynthMon Starter</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
            {STARTER_DEX_IDS.map((dexId) => {
              const sp = getSpecies(dexId);
              const el = ELEMENT_META[sp.element];
              return (
                <button key={dexId} type="button" onClick={() => chooseStarter(dexId)}
                  className="min-h-[44px] touch-manipulation rounded-[14px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-4 flex flex-col items-center gap-2 cursor-pointer transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)] active:scale-[0.98]">
                  <MonsterSvg dexId={dexId} size={108} />
                  <div className="text-base font-extrabold">{sp.name}</div>
                  <span className="px-2.5 py-0.5 rounded text-xs font-bold" style={{ backgroundColor: el.bg, color: el.color }}>{el.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </GameShell>
    );
  }

  return (
    <GameShell meta={meta} hud={hud} onReset={handleReset} saveBridge={saveBridge}>
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          {([['explore', 'Jelajah / Duel'], ['team', 'Tim & PC'], ['gym', '8 Gym & Liga'], ['dex', 'SynthDex']] as const).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}
              className={`min-h-[44px] touch-manipulation rounded-[8px] border border-[var(--border-strong)] px-3 py-1.5 text-xs font-extrabold cursor-pointer transition-[transform,background-color] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.98] ${tab === id ? 'bg-[#0F172A] text-white' : 'bg-[var(--surface-card)]'}`}>
              {label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-xs font-bold text-[var(--text-secondary)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-[8px] px-3 py-1.5">{log}</p>
        {tab === 'explore' && !battle && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {BIOMES.map((b) => (
              <div key={b.id} className="rounded-[12px] border border-[var(--border-strong)] p-3 flex flex-col gap-2 text-[#0F172A]" style={{ backgroundColor: b.bgColor }}>
                <div className="flex justify-between items-center"><span className="text-sm font-extrabold">{b.name}</span><span className="text-xs font-bold">Lv.{b.minLevel}-{b.maxLevel}</span></div>
                <div className="flex items-center gap-1">{b.wildDexIds.slice(0, 4).map((d) => <MonsterSvg key={d} dexId={d} size={40} />)}</div>
                <button type="button" onClick={() => startWildBattle(b)} className="min-h-[44px] touch-manipulation rounded-[8px] border border-[#0F172A] bg-[#0F172A] py-1.5 text-xs font-extrabold text-white cursor-pointer transition-transform duration-150 ease-[var(--ease-out-expo)] active:scale-[0.98]">Cari Monster Liar</button>
              </div>
            ))}
          </div>
        )}
        {tab === 'explore' && battle && (
          <SynthBattleView battle={battle} save={save} onMove={handlePlayerMove} onThrowCore={handleThrowCore}
            onFlee={() => { setBattle(null); setLog('Mundur dari pertarungan.'); }} />
        )}
        {(tab === 'team' || tab === 'gym' || tab === 'dex') && (
          <SynthTabs tab={tab} save={save}
            onHealAll={() => { const n = { ...save, team: healTeam(save.team) }; setSave(n); persist(n); setLog('Seluruh tim pulih penuh!'); }}
            onBuyCore={(t) => { const c = CORE_TIERS.find((x) => x.tier === t); if (!c || save.credits < c.cost) return; const n = { ...save, credits: save.credits - c.cost, cores: { ...save.cores, [t]: save.cores[t] + 1 } }; setSave(n); persist(n); setLog(`Membeli ${c.name}.`); }}
            onSendToBox={(uid) => { const u = save.team.find((x) => x.uid === uid); if (!u || save.team.length <= 1) return; const n = { ...save, team: save.team.filter((x) => x.uid !== uid), box: [...save.box, u] }; setSave(n); persist(n); }}
            onSendToTeam={(uid) => { const u = save.box.find((x) => x.uid === uid); if (!u || save.team.length >= MAX_TEAM_SIZE) return; const n = { ...save, box: save.box.filter((x) => x.uid !== uid), team: [...save.team, u] }; setSave(n); persist(n); }}
            onChallengeGym={startGymBattle} />
        )}
      </div>
    </GameShell>
  );
}
