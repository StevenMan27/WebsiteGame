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
import { SynthTabs } from './SynthTabs';
import { BIOMES, CORE_TIERS, STARTER_DEX_IDS, type BiomeDef, type GymLeaderDef } from './worldData';

type TabId = 'explore' | 'team' | 'gym' | 'dex';
interface ActiveBattle {
  kind: 'wild' | 'gym';
  leader?: GymLeaderDef;
  enemies: SynthUnit[];
  activeEnemyIdx: number;
  activePlayerIdx: number;
  bgColor: string;
}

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
    const starter = createSynthUnit(dexId, 5);
    const next: SynthSaveState = { ...createEmptySave(), started: true, team: [starter], dexCaught: [dexId] };
    setSave(next);
    persist(next);
    setLog(`Kamu memilih ${getSpecies(dexId).name}! Jelajahi bioma untuk menambah tim.`);
  }, [persist]);

  const startWildBattle = useCallback((biome: BiomeDef): void => {
    const firstAlive = save.team.findIndex((u) => u.hp > 0);
    if (firstAlive < 0) {
      const healed = { ...save, team: healTeam(save.team) };
      setSave(healed);
      persist(healed);
      setLog('Tim otomatis dipulihkan penuh di Pusat Medis!');
      return;
    }
    const dexId = biome.wildDexIds[Math.floor(Math.random() * biome.wildDexIds.length)] ?? 1;
    const lvl = biome.minLevel + Math.floor(Math.random() * (biome.maxLevel - biome.minLevel + 1));
    setBattle({ kind: 'wild', enemies: [createSynthUnit(dexId, lvl)], activeEnemyIdx: 0, activePlayerIdx: firstAlive, bgColor: biome.bgColor });
    setLog(`SynthMon liar ${getSpecies(dexId).name} Lv.${lvl} muncul di ${biome.name}!`);
  }, [persist, save]);

  const startGymBattle = useCallback((leader: GymLeaderDef): void => {
    const firstAlive = save.team.findIndex((u) => u.hp > 0);
    if (firstAlive < 0) {
      const healed = { ...save, team: healTeam(save.team) };
      setSave(healed);
      persist(healed);
      setLog('Tim dipulihkan dulu di Pusat Medis.');
      return;
    }
    const enemies = leader.teamDexIds.map((d, i) => createSynthUnit(d, leader.level + i));
    setTab('explore');
    setBattle({ kind: 'gym', leader, enemies, activeEnemyIdx: 0, activePlayerIdx: firstAlive, bgColor: '#F1F5F9' });
    setLog(`Duel melawan ${leader.name} (${leader.title}) dimulai!`);
  }, [persist, save]);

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
    const effText = pAtk.mult > 1 ? ' (Efektif!)' : pAtk.mult < 1 ? ' (Kurang efektif)' : '';

    if (eHp <= 0) {
      if (battle.activeEnemyIdx + 1 < enemies.length) {
        setBattle({ ...battle, enemies, activeEnemyIdx: battle.activeEnemyIdx + 1 });
        setLog(`${move.name} memberi ${pAtk.dmg} dmg${effText}. Lawan menurunkan SynthMon berikutnya!`);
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
        const recovered: SynthSaveState = { ...save, team: healTeam(team) };
        setSave(recovered);
        persist(recovered);
        setBattle(null);
        setLog('Seluruh tim pingsan — otomatis pulih penuh di Pusat Medis (tanpa kehilangan monster).');
        return;
      }
      const nextSave = { ...save, team };
      setSave(nextSave);
      persist(nextSave);
      setBattle({ ...battle, enemies, activePlayerIdx: nextAlive });
      setLog(`${getSpecies(pUnit.dexId).name} pingsan! Beralih ke ${getSpecies(team[nextAlive]?.dexId ?? 1).name}.`);
      return;
    }

    const nextSave = { ...save, team };
    setSave(nextSave);
    persist(nextSave);
    setBattle({ ...battle, enemies });
    setLog(`${move.name} -> ${pAtk.dmg}${effText} · Balasan lawan -${eAtk.dmg} HP.`);
  }, [battle, finishVictory, persist, save]);

  const handleThrowCore = useCallback((tier: 1 | 2 | 3): void => {
    if (!battle || battle.kind !== 'wild' || save.cores[tier] <= 0) return;
    const eUnit = battle.enemies[battle.activeEnemyIdx];
    const pUnit = save.team[battle.activePlayerIdx];
    if (!eUnit || !pUnit) return;
    const chance = calcCaptureChance(eUnit, tier);
    const cores = { ...save.cores, [tier]: save.cores[tier] - 1 };

    if (Math.random() <= chance) {
      const caughtUnit: SynthUnit = { ...eUnit, hp: eUnit.maxHp };
      const toTeam = save.team.length < MAX_TEAM_SIZE;
      const team = toTeam ? [...save.team, caughtUnit] : save.team;
      const box = toTeam ? save.box : [...save.box, caughtUnit];
      const dexCaught = save.dexCaught.includes(eUnit.dexId) ? save.dexCaught : [...save.dexCaught, eUnit.dexId];
      const nextSave: SynthSaveState = { ...save, cores, team, box, dexCaught };
      setSave(nextSave);
      persist(nextSave);
      setBattle(null);
      setLog(`Tertangkap! ${getSpecies(eUnit.dexId).name} masuk ke ${toTeam ? 'Tim Aktif' : 'Kotak PC'}!`);
      return;
    }

    const eSp = getSpecies(eUnit.dexId);
    const eMove = eSp.moves[0];
    const eAtk = eMove ? calcDamage(eUnit, pUnit, eMove) : { dmg: 5, mult: 1 };
    const pHp = Math.max(0, pUnit.hp - eAtk.dmg);
    const team = save.team.map((u, i) => (i === battle.activePlayerIdx ? { ...u, hp: pHp } : u));
    const finalTeam = team.every((u) => u.hp <= 0) ? healTeam(team) : team;
    const nextSave = { ...save, cores, team: finalTeam };
    setSave(nextSave);
    persist(nextSave);
    if (team.every((u) => u.hp <= 0)) {
      setBattle(null);
      setLog('Core gagal & tim pingsan — otomatis pulih di Pusat Medis.');
    } else {
      setLog(`Lepas! Peluang tadi ${Math.round(chance * 100)}%. Lawan membalas -${eAtk.dmg} HP.`);
    }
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
      setSave(res.data);
      persist(res.data);
      setBattle(null);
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
                  className="rounded-[14px] border-2 border-[var(--border-strong)] bg-[var(--surface-card)] p-4 flex flex-col items-center gap-2 cursor-pointer">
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

  const pUnit = battle ? save.team[battle.activePlayerIdx] : undefined;
  const eUnit = battle ? battle.enemies[battle.activeEnemyIdx] : undefined;
  const pSp = pUnit ? getSpecies(pUnit.dexId) : undefined;
  const eSp = eUnit ? getSpecies(eUnit.dexId) : undefined;

  return (
    <GameShell meta={meta} hud={hud} onReset={handleReset} saveBridge={saveBridge}>
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          {([['explore', 'Jelajah / Duel'], ['team', 'Tim & PC'], ['gym', '8 Gym & Liga'], ['dex', 'SynthDex']] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setTab(id)}
              className={`rounded-[8px] border-2 border-[var(--border-strong)] px-3 py-1.5 text-xs font-extrabold cursor-pointer ${tab === id ? 'bg-[#0F172A] text-white' : 'bg-[var(--surface-card)]'}`}>
              {label}
            </button>
          ))}
        </div>

        <p className="text-xs font-bold text-[var(--text-secondary)] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-[8px] px-3 py-1.5">{log}</p>

        {tab === 'explore' && !battle && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {BIOMES.map((b) => (
              <div key={b.id} className="rounded-[12px] border-2 border-[var(--border-strong)] p-3 flex flex-col gap-2 text-[#0F172A]" style={{ backgroundColor: b.bgColor }}>
                <div className="flex justify-between items-center"><span className="text-sm font-extrabold">{b.name}</span><span className="text-xs font-bold">Lv.{b.minLevel}-{b.maxLevel}</span></div>
                <div className="flex items-center gap-1">{b.wildDexIds.slice(0, 4).map((d) => <MonsterSvg key={d} dexId={d} size={40} />)}</div>
                <button type="button" onClick={() => startWildBattle(b)} className="rounded-[8px] border-2 border-[#0F172A] bg-[#0F172A] py-1.5 text-xs font-extrabold text-white cursor-pointer">Cari Monster Liar</button>
              </div>
            ))}
          </div>
        )}

        {tab === 'explore' && battle && pUnit && eUnit && pSp && eSp && (
          <div className="rounded-[14px] border-2 border-[var(--border-strong)] p-4 flex flex-col gap-3 text-[#0F172A]" style={{ backgroundColor: battle.bgColor }}>
            <div className="grid grid-cols-2 gap-3 items-center text-center">
              <div className="rounded-[10px] border-2 border-[#0F172A] bg-white/85 p-3 flex flex-col items-center gap-1">
                <MonsterSvg dexId={pUnit.dexId} size={92} />
                <div className="text-xs font-extrabold">{pSp.name} Lv.{pUnit.level}</div>
                <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden"><div className="h-full bg-[#22C55E]" style={{ width: `${Math.round((pUnit.hp / pUnit.maxHp) * 100)}%` }} /></div>
                <div className="text-[11px] font-bold">HP {pUnit.hp}/{pUnit.maxHp}</div>
              </div>
              <div className="rounded-[10px] border-2 border-[#0F172A] bg-white/85 p-3 flex flex-col items-center gap-1">
                <MonsterSvg dexId={eUnit.dexId} size={92} />
                <div className="text-xs font-extrabold">{eSp.name} Lv.{eUnit.level}</div>
                <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden"><div className="h-full bg-[#EF4444]" style={{ width: `${Math.round((eUnit.hp / eUnit.maxHp) * 100)}%` }} /></div>
                <div className="text-[11px] font-bold">HP {eUnit.hp}/{eUnit.maxHp}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {pSp.moves.map((m) => (
                <button key={m.name} type="button" onClick={() => handlePlayerMove(m)}
                  className="rounded-[8px] border-2 border-[#0F172A] bg-[#0F172A] py-2 px-2 text-xs font-extrabold text-white cursor-pointer">
                  {m.name} ({m.power})
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              {battle.kind === 'wild' && CORE_TIERS.map((c) => (
                <button key={c.tier} type="button" disabled={save.cores[c.tier] <= 0} onClick={() => handleThrowCore(c.tier)}
                  className="rounded-[8px] border-2 border-[#0F172A] bg-[#0284C7] disabled:opacity-45 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer">
                  {c.name} x{save.cores[c.tier]} ({Math.round(calcCaptureChance(eUnit, c.tier) * 100)}%)
                </button>
              ))}
              <button type="button" onClick={() => { setBattle(null); setLog('Mundur dari pertarungan.'); }}
                className="ml-auto rounded-[8px] border-2 border-[#0F172A] bg-white px-3 py-1.5 text-xs font-extrabold cursor-pointer">Kabur</button>
            </div>
          </div>
        )}

        {(tab === 'team' || tab === 'gym' || tab === 'dex') && (
          <SynthTabs
            tab={tab}
            save={save}
            onHealAll={() => { const n = { ...save, team: healTeam(save.team) }; setSave(n); persist(n); setLog('Seluruh tim pulih penuh!'); }}
            onBuyCore={(t) => { const c = CORE_TIERS.find((x) => x.tier === t); if (!c || save.credits < c.cost) return; const n = { ...save, credits: save.credits - c.cost, cores: { ...save.cores, [t]: save.cores[t] + 1 } }; setSave(n); persist(n); setLog(`Membeli ${c.name}.`); }}
            onSendToBox={(uid) => { const u = save.team.find((x) => x.uid === uid); if (!u || save.team.length <= 1) return; const n = { ...save, team: save.team.filter((x) => x.uid !== uid), box: [...save.box, u] }; setSave(n); persist(n); }}
            onSendToTeam={(uid) => { const u = save.box.find((x) => x.uid === uid); if (!u || save.team.length >= MAX_TEAM_SIZE) return; const n = { ...save, box: save.box.filter((x) => x.uid !== uid), team: [...save.team, u] }; setSave(n); persist(n); }}
            onChallengeGym={startGymBattle}
          />
        )}
      </div>
    </GameShell>
  );
}
