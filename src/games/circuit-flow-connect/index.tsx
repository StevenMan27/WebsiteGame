import { useCallback, useMemo, useRef, useState } from 'react';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import FlowBoard, { describeCellAt } from './Board';
import { FLOW_LEVELS } from './levels';
import type { GridPos } from './levels';
import { countFilledCells, extendPathTo, isLevelSolved, isPairComplete, startPathAt } from './logic';
import type { PathsMap } from './logic';

const SLUG = 'circuit-flow-connect';
const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:hover:';
const BTN = 'min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer';
const TRANS = 'transition-colors duration-200 ease-[var(--ease-out-expo)]';

function validateCleared(raw: unknown): number[] | null {
  if (!Array.isArray(raw)) return null;
  return Array.from(new Set(raw.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= FLOW_LEVELS.length)));
}

export default function CircuitFlowConnect() {
  const sound = useSound();
  const [cleared, setCleared] = useStorageState<number[]>('flow_cleared', [], validateCleared);
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const [paths, setPaths] = useState<PathsMap>({});
  const [won, setWon] = useState<boolean>(false);
  const [cursor, setCursor] = useState<GridPos>({ r: 0, c: 0 });
  const [kbdFocus, setKbdFocus] = useState<boolean>(false);
  const [announce, setAnnounce] = useState<string>('');

  const activePairRef = useRef<number | null>(null);
  const pathsRef = useRef<PathsMap>({});
  const svgRef = useRef<SVGSVGElement | null>(null);
  const level = FLOW_LEVELS[levelIdx] ?? FLOW_LEVELS[0]!;

  const filledPct = useMemo(() => {
    const total = level.size * level.size;
    return Math.round((countFilledCells(paths) / total) * 100);
  }, [level.size, paths]);

  const connectedCount = useMemo(
    () => level.pairs.filter((p) => isPairComplete(level, paths, p.id)).length,
    [level, paths],
  );

  const describeCell = (r: number, c: number): string => describeCellAt(level, paths, r, c);

  const loadLevel = useCallback((idx: number) => {
    setLevelIdx(idx);
    setPaths({});
    pathsRef.current = {};
    setWon(false);
    setCursor({ r: 0, c: 0 });
    activePairRef.current = null;
    setAnnounce(`Level ${idx + 1} dimuat.`);
    sound.click();
  }, [sound]);

  const applyPaths = (next: PathsMap, pairId: number | null): void => {
    const prev = pathsRef.current;
    if (next === prev) return;
    pathsRef.current = next;
    setPaths(next);
    if (pairId !== null) {
      const wasComplete = isPairComplete(level, prev, pairId);
      const nowComplete = isPairComplete(level, next, pairId);
      if (nowComplete && !wasComplete) {
        const doneNow = level.pairs.filter((p) => isPairComplete(level, next, p.id)).length;
        activePairRef.current = null;
        setAnnounce(`Pasangan ${pairId + 1} terhubung. ${doneNow} dari ${level.pairs.length} pasangan terhubung.`);
        sound.combo(doneNow, 380);
      } else if (wasComplete && !nowComplete) {
        setAnnounce(`Pasangan ${pairId + 1} terputus.`);
      }
    }
    if (isLevelSolved(level, next)) {
      setWon(true);
      activePairRef.current = null;
      const nextCleared = cleared.includes(level.id) ? cleared : [...cleared, level.id];
      setCleared(nextCleared);
      updateBestScore(SLUG, nextCleared.length);
      sound.milestone();
      setAnnounce('Sirkuit 100% aktif! Semua pasangan terhubung dan papan penuh.');
    }
  };

  const beginAt = (cell: GridPos): void => {
    const res = startPathAt(level, pathsRef.current, cell);
    activePairRef.current = res.pairId;
    applyPaths(res.paths, res.pairId);
    if (res.pairId !== null) {
      sound.tone({ frequency: 440, durationSec: 0.03, volume: 0.03, type: 'triangle' });
      setAnnounce(`Pasangan ${res.pairId + 1} dimulai di baris ${cell.r + 1} kolom ${cell.c + 1}.`);
    } else {
      setAnnounce('Sel kosong atau ujung jalur belum dipilih. Tekan Enter di node berwarna.');
    }
  };

  const extendAt = (cell: GridPos, reportInvalid: boolean): void => {
    const pairId = activePairRef.current;
    if (pairId === null) return;
    const next = extendPathTo(level, pathsRef.current, pairId, cell);
    if (next === pathsRef.current) {
      if (reportInvalid) setAnnounce(`Tidak bisa ke baris ${cell.r + 1} kolom ${cell.c + 1}.`);
      return;
    }
    applyPaths(next, pairId);
  };

  const moveCursor = (cell: GridPos): void => {
    setCursor(cell);
    setAnnounce(`${describeCell(cell.r, cell.c)}. ${activePairRef.current === null ? 'Tekan Enter untuk mulai.' : 'Enter untuk menyambung.'}`);
  };

  const stopDrag = (): void => {
    if (activePairRef.current !== null) {
      activePairRef.current = null;
      setAnnounce('Penarikan kabel berhenti.');
    }
  };

  const cancelDrag = (): void => {
    activePairRef.current = null;
    setAnnounce('Penarikan kabel dibatalkan.');
  };

  const nextIdx = (levelIdx + 1) % FLOW_LEVELS.length;

  return (
    <div className="mx-auto max-w-2xl space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold tabular-nums text-[var(--ink)]">
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">
          Lv {level.id}/30 ({level.size}x{level.size})
        </span>
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">
          Pasangan: {connectedCount}/{level.pairs.length} terhubung
        </span>
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">
          Isi: {filledPct}%
        </span>
        <span className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">
          <TrophyIcon className="h-3.5 w-3.5 text-[#EAB308]" /> {cleared.length}/30
        </span>
        <button
          type="button"
          onClick={() => loadLevel(levelIdx)}
          className={`${BTN} flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)] ${TRANS} ${HOVER}bg-[var(--bg)]`}
        >
          <ResetIcon className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <FlowBoard
        level={level}
        paths={paths}
        won={won}
        cursor={cursor}
        kbdFocus={kbdFocus}
        svgRef={svgRef}
        describeCell={describeCell}
        onBegin={beginAt}
        onExtend={(cell) => extendAt(cell, false)}
        onActivate={(cell) => {
          if (activePairRef.current === null) beginAt(cell);
          else extendAt(cell, true);
        }}
        onStop={stopDrag}
        onCancel={cancelDrag}
        onCursor={moveCursor}
        onKbdFocus={setKbdFocus}
        onNext={() => loadLevel(nextIdx)}
        nextLabel={levelIdx + 1 < FLOW_LEVELS.length ? 'Level Berikutnya' : 'Kembali ke Level 1'}
      />

      <p id="cfc-hint" className="text-center text-xs font-semibold text-[var(--ink)]">
        Seret dari node untuk menarik kabel. Keyboard: panah untuk pindah sel, Enter untuk mulai atau menyambung, Esc untuk berhenti.
      </p>

      <div className="flex flex-wrap justify-center gap-1.5 font-mono text-[11px] font-bold">
        {level.pairs.map((pair) => {
          const linked = isPairComplete(level, paths, pair.id);
          return (
            <span
              key={pair.id}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 ${
                linked
                  ? 'border-[#86EFAC] bg-[#DCFCE7] text-[#14532D]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]'
              }`}
            >
              <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: pair.color }} />
              Pasangan {pair.id + 1} {linked ? 'terhubung' : 'terputus'}
            </span>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FLOW_LEVELS.map((lv, idx) => (
          <button
            key={lv.id}
            type="button"
            onClick={() => loadLevel(idx)}
            aria-current={idx === levelIdx ? 'true' : undefined}
            aria-label={`Level ${lv.id}${cleared.includes(lv.id) ? ', selesai' : ''}${idx === levelIdx ? ', aktif' : ''}`}
            className={`${BTN} rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold ${TRANS} ${
              idx === levelIdx
                ? 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)]'
                : cleared.includes(lv.id)
                  ? 'border-[#86EFAC] bg-[#DCFCE7] text-[#14532D]'
                  : `border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] ${HOVER}bg-[var(--bg)]`
            }`}
          >
            {lv.id}
          </button>
        ))}
      </div>

      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">{announce}</p>
    </div>
  );
}
