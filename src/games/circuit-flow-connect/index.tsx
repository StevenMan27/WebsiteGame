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
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">
          Lv {level.id}/30 ({level.size}x{level.size})
        </span>
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">
          Pasangan: {connectedCount}/{level.pairs.length}
        </span>
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">
          Isi: {filledPct}%
        </span>
        <span className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">
          <TrophyIcon className="h-3.5 w-3.5 text-[#EAB308]" /> {cleared.length}/30
        </span>
        <button type="button" onClick={() => loadLevel(levelIdx)} className="flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)] hover:bg-[var(--bg)]">
          <ResetIcon className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="relative mx-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-slate-700/70 bg-gradient-to-b from-[#0F172A] to-[#020617] shadow-[0_16px_36px_rgba(2,6,23,0.5)]">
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
          <defs>
            <filter id="cfc-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4.5" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          {/* Subtle recessed grid pads */}
          {Array.from({ length: level.size }, (_, r) =>
            Array.from({ length: level.size }, (_, c) => (
              <rect
                key={`${r}-${c}`}
                x={c * cellPx + 3}
                y={r * cellPx + 3}
                width={cellPx - 6}
                height={cellPx - 6}
                rx="8"
                fill="rgba(30,41,59,0.52)"
                stroke="rgba(71,85,105,0.22)"
                strokeWidth="1"
              />
            )),
          )}

          {/* Cables with neon glow */}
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
                  strokeWidth={cellPx * 0.44}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={complete ? 0.34 : 0.22}
                  filter="url(#cfc-glow)"
                />
                <path
                  d={d}
                  fill="none"
                  stroke={pair.color}
                  strokeWidth={cellPx * 0.28}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={complete ? 1 : 0.88}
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
                    opacity="0.72"
                  />
                )}
              </g>
            );
          })}

          {/* Glossy nodes */}
          {level.pairs.map((pair) => (
            <g key={`n-${pair.id}`} pointerEvents="none" filter="url(#cfc-glow)">
              {[pair.start, pair.end].map((pos, idx) => (
                <g key={idx}>
                  <circle cx={cx(pos.c)} cy={cy(pos.r)} r={cellPx * 0.34} fill={pair.color} opacity="0.28" />
                  <circle
                    cx={cx(pos.c)}
                    cy={cy(pos.r)}
                    r={cellPx * 0.27}
                    fill={pair.color}
                    stroke="rgba(255,255,255,0.8)"
                    strokeWidth="2"
                  />
                  <ellipse cx={cx(pos.c) - cellPx * 0.07} cy={cy(pos.r) - cellPx * 0.08} rx={cellPx * 0.09} ry={cellPx * 0.05} fill="#FFFFFF" opacity="0.45" />
                </g>
              ))}
            </g>
          ))}
        </svg>

        {won && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0B1120]/78 backdrop-blur-xs text-white">
            <h2 className="font-display text-3xl font-extrabold text-[#4ADE80]">Sirkuit 100% Aktif!</h2>
            <button
              type="button"
              onClick={() => loadLevel((levelIdx + 1) % FLOW_LEVELS.length)}
              className="cursor-pointer rounded-xl bg-[#2563EB] px-6 py-2.5 font-bold text-white shadow-[0_8px_20px_rgba(37,99,235,0.45)] transition-all hover:bg-[#1D4ED8]"
            >
              {levelIdx + 1 < FLOW_LEVELS.length ? 'Level Berikutnya' : 'Kembali ke Level 1'}
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FLOW_LEVELS.map((lv, idx) => (
          <button
            key={lv.id}
            type="button"
            onClick={() => loadLevel(idx)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
              idx === levelIdx ? 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)]' : cleared.includes(lv.id) ? 'border-[#86EFAC] bg-[#DCFCE7] text-[#14532D]' : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--bg)]'
            }`}
          >
            {lv.id}
          </button>
        ))}
      </div>
    </div>
  );
}
