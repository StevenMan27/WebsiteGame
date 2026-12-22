import { useCallback, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { GameShell } from '../../app/components/GameShell';
import type { SaveSlotBridge } from '../../app/components/SaveSlotModal';
import { estimateSaveBytes, exportSaveCode, importSaveCode } from '../../engine/saveManager';
import { sanitizeUserText } from '../../engine/security';
import { readStorageJson, removeStorageKey, updateBestScore, writeStorageJson } from '../../engine/useStorage';
import {
  ALLOWED_COMMANDS, createFreshSession, createInitialSave, executeCommand,
  SAVE_SCHEMA_VERSION, validateNetRunnerSave,
  type CommandName, type MissionSession, type NetRunnerSave,
} from './commands';
import { createPuzzle, type ActivePuzzle } from './hackingPuzzles';
import { meta } from './meta';
import { getMissionById, HARDWARE_SPECS, MISSIONS, type HardwareKey, type NetworkNode } from './missions';
import { NetworkMap } from './networkMap';
import { PuzzlePanel } from './PuzzlePanel';

type MobileTab = 'map' | 'term' | 'shop';
const SAVE_KEY = 'save_netrunner-cyber-campaign';

export default function NetRunnerCyberCampaignGame() {
  const { reducedMotion } = useAppContext();
  const [save, setSave] = useState<NetRunnerSave>(() => {
    const raw = readStorageJson<unknown>(SAVE_KEY, null);
    return (raw ? validateNetRunnerSave(raw) : null) ?? createInitialSave();
  });
  const [session, setSession] = useState<MissionSession>(() => createFreshSession());
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState<string[]>([
    'NetRunner OS v6.8 siap. Ketik "help" atau gunakan tombol aksi cepat.',
  ]);
  const [puzzle, setPuzzle] = useState<ActivePuzzle | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>('term');
  const [lastSavedAt, setLastSavedAt] = useState<number>(() => Date.now());

  const saveRef = useRef(save);
  const sessionRef = useRef(session);
  saveRef.current = save;
  sessionRef.current = session;

  const mission = getMissionById(save.activeMissionId);

  const persistSave = useCallback((next: NetRunnerSave): void => {
    writeStorageJson(SAVE_KEY, next);
    setLastSavedAt(Date.now());
    updateBestScore(meta.slug, next.completedIds.length);
  }, []);

  const pushLogs = useCallback((entries: string[]): void => {
    setLogs((prev) => [...prev.slice(-26), ...entries]);
  }, []);

  const selectMission = useCallback((missionId: number): void => {
    setSave((prev) => {
      const next = { ...prev, activeMissionId: missionId };
      persistSave(next);
      return next;
    });
    setSession(createFreshSession());
    setPuzzle(null);
    const m = getMissionById(missionId);
    pushLogs([`[LINK] Target beralih ke ${m.code}: ${m.name} (${m.sector}).`]);
  }, [persistSave, pushLogs]);

  const runCommand = useCallback((raw: string): void => {
    const curSave = saveRef.current;
    const curMission = getMissionById(curSave.activeMissionId);
    const res = executeCommand(raw, sessionRef.current, curSave, curMission);
    pushLogs(res.logs);

    if (res.disconnected) {
      const penalty = Math.min(45, Math.round(curSave.credits * 0.1));
      const nextSave: NetRunnerSave = {
        ...curSave,
        credits: Math.max(0, curSave.credits - penalty),
        totalDisconnected: curSave.totalDisconnected + 1,
      };
      setSave(nextSave);
      persistSave(nextSave);
      setSession(createFreshSession());
      setPuzzle(null);
      pushLogs([`[PENALTY] Denda koneksi terputus -${penalty} cr.`]);
      return;
    }

    setSession(res.nextSession);
    if (res.openPuzzle) {
      setPuzzle(createPuzzle(curMission.puzzleType, curMission.difficulty, curSave.hardware.ram));
    }

    if (res.missionComplete) {
      const alreadyDone = curSave.completedIds.includes(curMission.id);
      const bonus = alreadyDone ? Math.round(curMission.reward * 0.45) : curMission.reward;
      const completedIds = alreadyDone ? curSave.completedIds : [...curSave.completedIds, curMission.id];
      const nextId = curMission.id < 30 && !alreadyDone ? curMission.id + 1 : curMission.id;
      const nextSave: NetRunnerSave = {
        ...curSave,
        credits: curSave.credits + bonus,
        completedIds,
        activeMissionId: nextId,
      };
      setSave(nextSave);
      persistSave(nextSave);
      setSession(createFreshSession());
      setPuzzle(null);
      if (completedIds.length === 30) {
        pushLogs(['[VICTORY] ORBITAL CORE DITEMBUS! Seluruh 30 misi selesai.']);
      } else if (nextId !== curMission.id) {
        pushLogs([`[NEXT] Target berikutnya siap: NR-${String(nextId).padStart(2, '0')}.`]);
      }
    }
  }, [persistSave, pushLogs]);

  const handleSubmit = useCallback((e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const safe = sanitizeUserText(input, 96);
    setInput('');
    if (safe) runCommand(safe);
  }, [input, runCommand]);

  const handleBuyHardware = useCallback((key: HardwareKey): void => {
    const spec = HARDWARE_SPECS.find((s) => s.key === key);
    if (!spec) return;
    const curTier = save.hardware[key];
    const cost = spec.costs[curTier];
    if (curTier >= 6 || cost === undefined || save.credits < cost) return;
    const next: NetRunnerSave = {
      ...save,
      credits: save.credits - cost,
      hardware: { ...save.hardware, [key]: curTier + 1 },
    };
    setSave(next);
    persistSave(next);
    pushLogs([`[UPGRADE] ${spec.label} naik ke Tier ${curTier + 1}/6.`]);
  }, [persistSave, pushLogs, save]);

  const handleNodeSelect = useCallback((node: NetworkNode): void => {
    setSession((prev) => ({ ...prev, activeNodeId: node.id }));
    const cmdMap: Record<NetworkNode['role'], CommandName> = {
      entry: 'scan',
      proxy: 'probe',
      firewall: 'crack',
      vault: 'download',
    };
    pushLogs([`[NODE] Fokus ${node.label} (${node.role}). Rekomendasi: "${cmdMap[node.role]}".`]);
  }, [pushLogs]);

  const handleReset = useCallback((): void => {
    removeStorageKey(SAVE_KEY);
    const fresh = createInitialSave();
    setSave(fresh);
    persistSave(fresh);
    setSession(createFreshSession());
    setPuzzle(null);
    setLogs(['[RESET] Identitas NetRunner baru aktif.']);
  }, [persistSave]);

  const saveBridge = useMemo<SaveSlotBridge>(() => ({
    schemaVersion: SAVE_SCHEMA_VERSION,
    lastSavedAt,
    byteSize: estimateSaveBytes(meta.slug, SAVE_SCHEMA_VERSION, save),
    exportCode: () => exportSaveCode(meta.slug, SAVE_SCHEMA_VERSION, save),
    importCode: (code: string) => {
      const res = importSaveCode(code, meta.slug, SAVE_SCHEMA_VERSION, validateNetRunnerSave);
      if (!res.ok) return { ok: false, message: res.reason };
      setSave(res.data);
      persistSave(res.data);
      setSession(createFreshSession());
      setPuzzle(null);
      return { ok: true, message: 'Save NetRunner berhasil dimuat.' };
    },
    resetSave: handleReset,
  }), [handleReset, lastSavedAt, persistSave, save]);

  const traceHigh = session.trace >= 75;
  const hud = (
    <div className="flex items-center gap-2 text-xs font-mono font-extrabold tabular-nums">
      <span className="px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#0F172A] text-[#34D399]">{save.completedIds.length}/30</span>
      <span className="px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEF3C7] text-[#92400E]">{save.credits} cr</span>
      <span className={`px-2 py-1 rounded-[6px] border border-[var(--border-strong)] ${traceHigh ? 'bg-[#FEE2E2] text-[#991B1B]' : 'bg-[#E0F2FE] text-[#075985]'}`}>
        TRACE {session.trace.toFixed(0)}%
      </span>
    </div>
  );

  return (
    <GameShell meta={meta} hud={hud} onReset={handleReset} saveBridge={saveBridge}>
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 py-4 flex flex-col gap-3">
        <div className="flex lg:hidden gap-1.5">
          {([['map', 'Peta Node'], ['term', 'Terminal'], ['shop', 'Hardware']] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setMobileTab(id)}
              className={`flex-1 rounded-[8px] border-2 border-[var(--border-strong)] py-1.5 text-xs font-extrabold cursor-pointer ${mobileTab === id ? 'bg-[#0F172A] text-[#67E8F9]' : 'bg-[var(--surface-card)]'}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1.15fr_0.8fr] gap-3 items-start">
          <div className={`flex flex-col gap-2.5 ${mobileTab === 'map' ? 'flex' : 'hidden lg:flex'}`}>
            <NetworkMap mission={mission} session={session} reducedMotion={reducedMotion} onSelectNode={handleNodeSelect} />
            <div className="rounded-[12px] border-2 border-[var(--border-strong)] bg-[var(--surface-card)] p-2.5">
              <div className="text-[11px] font-extrabold text-[var(--text-muted)] uppercase mb-1.5">Daftar 30 Misi</div>
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-1">
                {MISSIONS.map((m) => {
                  const done = save.completedIds.includes(m.id);
                  const active = m.id === save.activeMissionId;
                  return (
                    <button key={m.id} type="button" onClick={() => selectMission(m.id)}
                      className={`rounded-[6px] border py-1 text-[11px] font-mono font-extrabold cursor-pointer ${active ? 'border-[#0EA5E9] bg-[#0F172A] text-[#67E8F9]' : done ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]' : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'}`}>
                      {m.id}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className={`flex flex-col gap-2.5 ${mobileTab === 'term' ? 'flex' : 'hidden lg:flex'}`}>
            <div className="rounded-[12px] border-2 border-[var(--border-strong)] bg-[#020617] p-3 flex flex-col gap-2">
              <div className="h-2.5 w-full rounded-full bg-[#1E293B] overflow-hidden">
                <div className={`h-full ${traceHigh ? 'bg-[#EF4444]' : 'bg-[#06B6D4]'}`} style={{ width: `${Math.min(100, session.trace)}%` }} />
              </div>
              <div className="h-56 overflow-y-auto font-mono text-[11px] leading-relaxed text-[#A7F3D0] flex flex-col gap-1 pr-1">
                {logs.map((line, i) => <div key={i}>{line}</div>)}
              </div>
              <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, 96))}
                  maxLength={96}
                  placeholder="scan / probe / crack / bypass / download"
                  aria-label="Input perintah terminal"
                  className="flex-1 min-w-0 rounded-[8px] border border-[#334155] bg-[#0F172A] px-2.5 py-2 font-mono text-xs text-[#E2E8F0]"
                />
                <button type="submit" className="rounded-[8px] border border-[#10B981] bg-[#065F46] px-3 py-2 font-mono text-xs font-extrabold text-[#ECFDF5] cursor-pointer">
                  RUN
                </button>
              </form>
              <div className="flex flex-wrap gap-1.5">
                {ALLOWED_COMMANDS.map((cmd) => (
                  <button key={cmd} type="button" onClick={() => runCommand(cmd)}
                    className="rounded-[6px] border border-[#334155] bg-[#0F172A] hover:border-[#38BDF8] px-2 py-1 font-mono text-[11px] font-bold text-[#67E8F9] cursor-pointer">
                    {cmd}
                  </button>
                ))}
              </div>
            </div>
            {puzzle && (
              <PuzzlePanel
                puzzle={puzzle}
                onUpdate={setPuzzle}
                onSolved={(msg) => {
                  setPuzzle(null);
                  setSession((prev) => ({ ...prev, cracked: true }));
                  pushLogs([`[CRACKED] ${msg}`]);
                }}
                onFailed={(msg) => {
                  setPuzzle(null);
                  setSession((prev) => ({ ...prev, trace: Math.min(100, prev.trace + 10) }));
                  pushLogs([`[FAIL] ${msg} (+10% Trace)`]);
                }}
                onCancel={() => setPuzzle(null)}
              />
            )}
          </div>

          <div className={`rounded-[12px] border-2 border-[var(--border-strong)] bg-[var(--surface-card)] p-3 flex flex-col gap-2.5 ${mobileTab === 'shop' ? 'flex' : 'hidden lg:flex'}`}>
            <div className="text-sm font-extrabold">Hardware Rig (6 Tier)</div>
            {HARDWARE_SPECS.map((spec) => {
              const tier = save.hardware[spec.key];
              const cost = spec.costs[tier];
              const maxed = tier >= 6 || cost === undefined;
              return (
                <div key={spec.key} className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span>{spec.label}</span>
                    <span className="font-mono text-[#0284C7]">T{tier}/6</span>
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">{spec.effectLabel}</div>
                  <button type="button" disabled={maxed || save.credits < cost} onClick={() => handleBuyHardware(spec.key)}
                    className="rounded-[7px] border border-[var(--border-strong)] bg-[#0F172A] disabled:opacity-45 py-1.5 text-[11px] font-extrabold text-[#67E8F9] cursor-pointer">
                    {maxed ? 'MAX TIER' : `Upgrade (${cost} cr)`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
