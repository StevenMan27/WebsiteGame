import { useCallback, useMemo, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { FLOW_LEVELS } from './levels';
import {
  countFilledCells,
  extendPathTo,
  isLevelSolved,
  isPairComplete,
  startPathAt,
} from './logic';
import type { PathsMap } from './logic';

const SLUG = 'circuit-flow-connect';
const BOARD_PX = 420;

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

  const activePairRef = useRef<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const level = FLOW_LEVELS[levelIdx] ?? FLOW_LEVELS[0]!;
  const cellPx = BOARD_PX / level.size;

  const filledPct = useMemo(() => {
    const total = level.size * level.size;
    return Math.round((countFilledCells(paths) / total) * 100);
  }, [level.size, paths]);

  const connectedCount = useMemo(
    () => level.pairs.filter((p) => isPairComplete(level, paths, p.id)).length,
    [level, paths],
  );

  const loadLevel = useCallback((idx: number) => {
    setLevelIdx(idx);
    setPaths({});
    setWon(false);
    activePairRef.current = null;
    sound.click();
  }, [sound]);

  const cellFromEvent = (e: PointerEvent<SVGSVGElement>): { r: number; c: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const c = Math.floor((x / Math.max(1, rect.width)) * level.size);
    const r = Math.floor((y / Math.max(1, rect.height)) * level.size);
    if (r < 0 || r >= level.size || c < 0 || c >= level.size) return null;
    return { r, c };
  };

  const onPointerDown = (e: PointerEvent<SVGSVGElement>): void => {
    if (won) return;
    const cell = cellFromEvent(e);
    if (!cell) return;
    const res = startPathAt(level, paths, cell);
    activePairRef.current = res.pairId;
    setPaths(res.paths);
    if (res.pairId !== null) {
      sound.tone({ frequency: 440, durationSec: 0.03, volume: 0.03, type: 'triangle' });
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
    }
  };

  const onPointerMove = (e: PointerEvent<SVGSVGElement>): void => {
    const pairId = activePairRef.current;
    if (pairId === null || won) return;
    const cell = cellFromEvent(e);
    if (!cell) return;
    setPaths((prev) => {
      const prevComplete = isPairComplete(level, prev, pairId);
      const next = extendPathTo(level, prev, pairId, cell);
      if (next === prev) return prev;
      const nowComplete = isPairComplete(level, next, pairId);
      if (!prevComplete && nowComplete) {
        const doneNow = level.pairs.filter((p) => isPairComplete(level, next, p.id)).length;
        sound.combo(doneNow, 380);
      }
      if (isLevelSolved(level, next)) {
        setWon(true);
        activePairRef.current = null;
        const nextCleared = cleared.includes(level.id) ? cleared : [...cleared, level.id];
        setCleared(nextCleared);
        updateBestScore(SLUG, nextCleared.length);
        sound.milestone();
      }
      return next;
    });
  };

  const onPointerUp = (): void => {
    activePairRef.current = null;
  };

  const cx = (c: number): number => c * cellPx + cellPx / 2;
  const cy = (r: number): number => r * cellPx + cellPx / 2;

  return (
    <div className="mx-auto max-w-2xl space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold tabular-nums text-[var(--ink)]">
        <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          Lv {level.id}/30 ({level.size}x{level.size})
        </span>
        <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          Pasangan: {connectedCount}/{level.pairs.length}
        </span>
        <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          Isi: {filledPct}%
        </span>
        <span className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          <TrophyIcon className="h-3.5 w-3.5 text-[#EAB308]" /> {cleared.length}/30
        </span>
        <button type="button" onClick={() => loadLevel(levelIdx)} className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          <ResetIcon className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="relative mx-auto w-full max-w-[440px] overflow-hidden border-2 border-[var(--border)] bg-[#0B1120] shadow-[4px_4px_0px_var(--shadow)]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${BOARD_PX} ${BOARD_PX}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="block w-full cursor-pointer touch-none select-none"
          role="img"
          aria-label={`Papan sirkuit level ${level.id}`}
        >
          {/* Grid */}
          {Array.from({ length: level.size + 1 }, (_, i) => (
            <g key={i} stroke="#1E293B" strokeWidth="1.5">
              <line x1={i * cellPx} y1={0} x2={i * cellPx} y2={BOARD_PX} />
              <line x1={0} y1={i * cellPx} x2={BOARD_PX} y2={i * cellPx} />
            </g>
          ))}

          {/* Cables */}
          {level.pairs.map((pair) => {
            const pts = paths[pair.id];
            if (!pts || pts.length < 2) return null;
            const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${cx(p.c)} ${cy(p.r)}`).join(' ');
            const complete = isPairComplete(level, paths, pair.id);
            return (
              <g key={pair.id} pointerEvents="none">
                <path
                  d={d}
                  fill="none"
                  stroke={pair.color}
                  strokeWidth={cellPx * 0.36}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={complete ? 1 : 0.85}
                />
                {complete && (
                  <path
                    d={d}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={cellPx * 0.08}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="6 10"
                    opacity="0.7"
                  />
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {level.pairs.map((pair) => (
            <g key={`n-${pair.id}`} pointerEvents="none">
              {[pair.start, pair.end].map((pos, idx) => (
                <circle
                  key={idx}
                  cx={cx(pos.c)}
                  cy={cy(pos.r)}
                  r={cellPx * 0.32}
                  fill={pair.color}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
              ))}
            </g>
          ))}
        </svg>

        {won && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0B1120]/80 text-white">
            <h2 className="font-display text-3xl font-extrabold text-[#4ADE80]">Sirkuit 100% Aktif!</h2>
            <button
              type="button"
              onClick={() => loadLevel((levelIdx + 1) % FLOW_LEVELS.length)}
              className="border-2 border-white bg-[#2563EB] px-6 py-2.5 font-bold text-white shadow-[4px_4px_0px_#FFFFFF]"
            >
              {levelIdx + 1 < FLOW_LEVELS.length ? 'Level Berikutnya' : 'Kembali ke Level 1'}
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1">
        {FLOW_LEVELS.map((lv, idx) => (
          <button
            key={lv.id}
            type="button"
            onClick={() => loadLevel(idx)}
            className={`border-2 border-[var(--border)] px-2 py-1 font-mono text-[11px] font-bold ${
              idx === levelIdx ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : cleared.includes(lv.id) ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[var(--surface)] text-[var(--ink)]'
            }`}
          >
            {lv.id}
          </button>
        ))}
      </div>
    </div>
  );
}
