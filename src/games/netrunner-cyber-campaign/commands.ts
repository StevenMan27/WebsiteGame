import { clampFinite, isRecord, sanitizeUserText } from '../../engine/security';
import { getMissionById, type HardwareKey, type MissionDef } from './missions';

export type CommandName = 'scan' | 'probe' | 'crack' | 'bypass' | 'download' | 'clear-logs' | 'help';
export const SAVE_SCHEMA_VERSION = 1;

export const ALLOWED_COMMANDS: readonly CommandName[] = [
  'scan', 'probe', 'crack', 'bypass', 'download', 'clear-logs', 'help',
];

export interface NetRunnerSave {
  credits: number;
  activeMissionId: number;
  completedIds: number[];
  hardware: Record<HardwareKey, number>; // tier 1..6
  totalDisconnected: number;
}

export interface MissionSession {
  scanned: boolean;
  probed: boolean;
  cracked: boolean;
  bypassed: boolean;
  downloaded: boolean;
  trace: number; // 0..100
  activeNodeId: string;
}

export interface CommandResult {
  nextSession: MissionSession;
  logs: string[];
  openPuzzle: boolean;
  missionComplete: boolean;
  disconnected: boolean;
}

export function createInitialSave(): NetRunnerSave {
  return {
    credits: 240,
    activeMissionId: 1,
    completedIds: [],
    hardware: { cpu: 1, ram: 1, proxy: 1, icebreaker: 1 },
    totalDisconnected: 0,
  };
}

export function createFreshSession(): MissionSession {
  return {
    scanned: false,
    probed: false,
    cracked: false,
    bypassed: false,
    downloaded: false,
    trace: 0,
    activeNodeId: 'entry',
  };
}

export function validateNetRunnerSave(raw: unknown): NetRunnerSave | null {
  if (!isRecord(raw)) return null;
  const hwRaw = isRecord(raw['hardware']) ? raw['hardware'] : {};
  const completedIds = Array.isArray(raw['completedIds'])
    ? Array.from(new Set(raw['completedIds'].filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 30)))
    : [];
  return {
    credits: Math.floor(clampFinite(raw['credits'], 0, 100_000_000, 240)),
    activeMissionId: Math.floor(clampFinite(raw['activeMissionId'], 1, 30, 1)),
    completedIds,
    hardware: {
      cpu: Math.floor(clampFinite(hwRaw['cpu'], 1, 6, 1)),
      ram: Math.floor(clampFinite(hwRaw['ram'], 1, 6, 1)),
      proxy: Math.floor(clampFinite(hwRaw['proxy'], 1, 6, 1)),
      icebreaker: Math.floor(clampFinite(hwRaw['icebreaker'], 1, 6, 1)),
    },
    totalDisconnected: Math.floor(clampFinite(raw['totalDisconnected'], 0, 9999, 0)),
  };
}

export function parseSafeCommand(rawInput: string): CommandName | null {
  const clean = sanitizeUserText(rawInput, 96).toLowerCase();
  const token = clean.split(' ')[0] ?? '';
  const match = ALLOWED_COMMANDS.find((cmd) => cmd === token);
  return match ?? null;
}

export function executeCommand(
  rawInput: string,
  session: MissionSession,
  save: NetRunnerSave,
  mission: MissionDef = getMissionById(save.activeMissionId),
): CommandResult {
  const cmd = parseSafeCommand(rawInput);
  if (!cmd) {
    const safeEcho = sanitizeUserText(rawInput, 48);
    return {
      nextSession: session,
      logs: [`[ERR] Perintah tidak dikenal: "${safeEcho || '(kosong)'}". Ketik "help".`],
      openPuzzle: false,
      missionComplete: false,
      disconnected: false,
    };
  }

  const proxyFactor = Math.max(0.32, 1 - (save.hardware.proxy - 1) * 0.13);
  const iceFactor = Math.max(0.4, 1 - (save.hardware.icebreaker - 1) * 0.12);
  const addTrace = (base: number): number => Math.min(100, Math.round((session.trace + base * proxyFactor) * 10) / 10);

  if (cmd === 'help') {
    return {
      nextSession: session,
      logs: ['Alur aman: scan -> probe -> crack (puzzle) -> bypass -> download. Gunakan clear-logs untuk menurunkan Trace.'],
      openPuzzle: false, missionComplete: false, disconnected: false,
    };
  }

  if (cmd === 'clear-logs') {
    const drop = 16 + save.hardware.proxy * 3;
    const nextTrace = Math.max(0, Math.round((session.trace - drop) * 10) / 10);
    return {
      nextSession: { ...session, trace: nextTrace },
      logs: [`[OK] Log dibersihkan. Trace turun menjadi ${nextTrace}%.`],
      openPuzzle: false, missionComplete: false, disconnected: false,
    };
  }

  let next = { ...session };
  const logs: string[] = [];
  let openPuzzle = false;
  let missionComplete = false;

  if (cmd === 'scan') {
    next.scanned = true;
    next.activeNodeId = 'proxy';
    next.trace = addTrace(mission.traceRate * 0.45);
    logs.push(`[SCAN] ${mission.code} ${mission.name}: 4 node terpetakan. Lanjut "probe".`);
  } else if (cmd === 'probe') {
    if (!session.scanned) {
      logs.push('[WARN] Jalankan "scan" terlebih dahulu.');
    } else {
      next.probed = true;
      next.activeNodeId = 'firewall';
      next.trace = addTrace(mission.traceRate * 0.65);
      logs.push(`[PROBE] Celah terdeteksi (puzzle ${mission.puzzleType.toUpperCase()}). Lanjut "crack".`);
    }
  } else if (cmd === 'crack') {
    if (!session.probed) {
      logs.push('[WARN] Jalankan "probe" sebelum memecahkan enkripsi.');
    } else if (session.cracked) {
      logs.push('[OK] Enkripsi sudah terbuka. Lanjut "bypass".');
    } else {
      next.trace = addTrace(mission.traceRate * 0.55 * iceFactor);
      openPuzzle = true;
      logs.push(`[CRACK] Membuka modul intrusi ${mission.puzzleType.toUpperCase()}...`);
    }
  } else if (cmd === 'bypass') {
    if (!session.cracked) {
      logs.push('[WARN] Selesaikan puzzle "crack" terlebih dahulu.');
    } else {
      next.bypassed = true;
      next.activeNodeId = 'vault';
      next.trace = addTrace(mission.traceRate * 0.7 * iceFactor);
      logs.push('[BYPASS] Firewall dilewati. Jalankan "download" untuk menyelesaikan misi.');
    }
  } else if (cmd === 'download') {
    if (!session.bypassed) {
      logs.push('[WARN] Lewati firewall dengan "bypass" terlebih dahulu.');
    } else {
      next.downloaded = true;
      missionComplete = true;
      logs.push(`[SUCCESS] Data ${mission.code} berhasil diunduh! Hadiah +${mission.reward} cr.`);
    }
  }

  const disconnected = !missionComplete && next.trace >= 100;
  if (disconnected) {
    logs.push('[ALERT] TRACE 100%! Koneksi terputus paksa. Save & hardware tetap aman.');
  }
  return { nextSession: next, logs, openPuzzle, missionComplete, disconnected };
}
