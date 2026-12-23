import { useCallback, useMemo, useState } from 'react';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore, useStorageState } from '../../engine/useStorage';
import { LASER_LEVELS, buildGrid } from './levels';
import { GRID_SIZE, traceLasers } from './raycast';
import type { CellState } from './raycast';

const SLUG = 'laser-mirror-labyrinth';
const CELL = 56;
const BOARD_PX = GRID_SIZE * CELL;

function validateCleared(raw: unknown): number[] | null {
  if (!Array.isArray(raw)) return null;
  return Array.from(new Set(raw.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= LASER_LEVELS.length)));
}

export default function LaserMirrorLabyrinth() {
  const sound = useSound();
  const [cleared, setCleared] = useStorageState<number[]>('laser_cleared', [], validateCleared);
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const [grid, setGrid] = useState<CellState[][]>(() => buildGrid(LASER_LEVELS[0]!, false));
  const [clicks, setClicks] = useState<number>(0);
  const [bestCount, setBestCount] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);

  const level = LASER_LEVELS[levelIdx] ?? LASER_LEVELS[0]!;
  const trace = useMemo(() => traceLasers(grid), [grid]);

  const loadLevel = useCallback((idx: number) => {
    const lv = LASER_LEVELS[idx] ?? LASER_LEVELS[0]!;
    setLevelIdx(idx);
    setGrid(buildGrid(lv, false));
    setClicks(0);
    sound.click();
  }, [sound]);

  const rotateCell = useCallback((x: number, y: number) => {
    const cur = grid[y]?.[x];
    if (!cur || (cur.kind !== 'mirror' && cur.kind !== 'splitter')) return;
    const next = grid.map((row, ry) =>
      row.map((cell, rx) =>
        rx === x && ry === y
          ? { ...cell, angle: cell.angle === 'slash' ? 'backslash' as const : 'slash' as const }
          : cell,
      ),
    );
    setGrid(next);
    setClicks((c) => c + 1);
    const nextTrace = traceLasers(next);
    if (nextTrace.allLit) {
      const nextCleared = cleared.includes(level.id) ? cleared : [...cleared, level.id];
      setCleared(nextCleared);
      updateBestScore(SLUG, nextCleared.length);
      setBestCount(Math.max(bestCount, nextCleared.length));
      sound.milestone();
    } else {
      sound.tone({ frequency: 660, durationSec: 0.04, volume: 0.035, type: 'triangle' });
    }
  }, [bestCount, cleared, grid, level.id, setCleared, sound]);

  const center = (v: number): number => v * CELL + CELL / 2;

  return (
    <div className="mx-auto max-w-2xl space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold tabular-nums text-[var(--ink)]">
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">
          Lv {level.id}/20 — {level.name}
        </span>
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">Klik: {clicks}</span>
        <span className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">
          <TrophyIcon className="h-3.5 w-3.5 text-[#EAB308]" /> {cleared.length}/20
        </span>
        <button type="button" onClick={() => loadLevel(levelIdx)} className="flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)] hover:bg-[var(--bg)]">
          <ResetIcon className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="relative mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-700/70 bg-gradient-to-b from-[#0C1426] to-[#050911] shadow-[0_16px_36px_rgba(2,6,23,0.5)]">
        <svg viewBox={`0 0 ${BOARD_PX} ${BOARD_PX}`} className="block w-full select-none" role="img" aria-label={`Labirin laser ${level.name}`}>
          <defs>
            <filter id="lml-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <linearGradient id="lml-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
          </defs>
          {/* Subtle optical bench grid */}
          {Array.from({ length: GRID_SIZE + 1 }, (_, i) => (
            <g key={i} stroke="rgba(148,163,184,0.12)" strokeWidth="1">
              <line x1={i * CELL} y1={0} x2={i * CELL} y2={BOARD_PX} />
              <line x1={0} y1={i * CELL} x2={BOARD_PX} y2={i * CELL} />
            </g>
          ))}

          {/* Laser beam glow + core */}
          {trace.segments.map((seg, i) => (
            <g key={i} pointerEvents="none" filter="url(#lml-glow)">
              <line
                x1={center(seg.x1)} y1={center(seg.y1)}
                x2={center(seg.x2)} y2={center(seg.y2)}
                stroke="rgba(239,68,68,0.42)" strokeWidth="10" strokeLinecap="round"
              />
              <line
                x1={center(seg.x1)} y1={center(seg.y1)}
                x2={center(seg.x2)} y2={center(seg.y2)}
                stroke="#FCA5A5" strokeWidth="3.2" strokeLinecap="round"
              />
              <line
                x1={center(seg.x1)} y1={center(seg.y1)}
                x2={center(seg.x2)} y2={center(seg.y2)}
                stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.85"
              />
            </g>
          ))}

          {/* Cells */}
          {grid.map((row, y) =>
            row.map((cell, x) => {
              const cx = center(x);
              const cy = center(y);
              const interactive = cell.kind === 'mirror' || cell.kind === 'splitter';
              const lit = cell.kind === 'target' && trace.litTargets.has(`${x},${y}`);
              return (
                <g
                  key={`${x},${y}`}
                  onClick={() => rotateCell(x, y)}
                  style={{ cursor: interactive ? 'pointer' : 'default' }}
                >
                  <rect x={x * CELL + 1} y={y * CELL + 1} width={CELL - 2} height={CELL - 2} fill="transparent" />
                  {cell.kind === 'wall' && (
                    <rect x={x * CELL + 5} y={y * CELL + 5} width={CELL - 10} height={CELL - 10} rx="7" fill="url(#lml-wall)" stroke="rgba(148,163,184,0.3)" strokeWidth="1.2" />
                  )}
                  {cell.kind === 'emitter' && (
                    <g filter="url(#lml-glow)">
                      <rect x={x * CELL + 11} y={y * CELL + 11} width={CELL - 22} height={CELL - 22} rx="9" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.6" />
                      <circle cx={cx} cy={cy} r="5.5" fill="#FEF08A" />
                    </g>
                  )}
                  {cell.kind === 'target' && (
                    <g filter={lit ? 'url(#lml-glow)' : undefined}>
                      {lit && <circle cx={cx} cy={cy} r="20" fill="#4ADE80" opacity="0.24" />}
                      <circle cx={cx} cy={cy} r={lit ? 15 : 13.5} fill={lit ? '#22C55E' : '#0F172A'} stroke={lit ? '#DCFCE7' : '#4ADE80'} strokeWidth="2.4" />
                      <circle cx={cx} cy={cy} r="5" fill={lit ? '#FFFFFF' : '#166534'} />
                    </g>
                  )}
                  {cell.kind === 'mirror' && (
                    <g filter="url(#lml-glow)">
                      <line
                        x1={cx - 17}
                        y1={cell.angle === 'slash' ? cy + 17 : cy - 17}
                        x2={cx + 17}
                        y2={cell.angle === 'slash' ? cy - 17 : cy + 17}
                        stroke="#0284C7" strokeWidth="7.5" strokeLinecap="round" opacity="0.48"
                      />
                      <line
                        x1={cx - 17}
                        y1={cell.angle === 'slash' ? cy + 17 : cy - 17}
                        x2={cx + 17}
                        y2={cell.angle === 'slash' ? cy - 17 : cy + 17}
                        stroke="#7DD3FC" strokeWidth="4" strokeLinecap="round"
                      />
                    </g>
                  )}
                  {cell.kind === 'splitter' && (
                    <g>
                      <rect x={cx - 18} y={cy - 18} width="36" height="36" rx="8" fill="rgba(250,204,21,0.1)" stroke="#FDE047" strokeWidth="1.2" strokeDasharray="4 3" />
                      <line
                        x1={cx - 15}
                        y1={cell.angle === 'slash' ? cy + 15 : cy - 15}
                        x2={cx + 15}
                        y2={cell.angle === 'slash' ? cy - 15 : cy + 15}
                        stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="6 4"
                      />
                    </g>
                  )}
                </g>
              );
            }),
          )}
        </svg>

        {trace.allLit && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#070B14]/78 backdrop-blur-xs text-white">
            <h2 className="font-display text-3xl font-extrabold text-[#4ADE80]">Semua Sensor Aktif!</h2>
            <p className="font-mono text-sm">Selesai dalam {clicks} klik.</p>
            <button
              type="button"
              onClick={() => loadLevel((levelIdx + 1) % LASER_LEVELS.length)}
              className="cursor-pointer rounded-xl bg-[#2563EB] px-6 py-2.5 font-bold text-white shadow-[0_8px_20px_rgba(37,99,235,0.45)] hover:bg-[#1D4ED8]"
            >
              {levelIdx + 1 < LASER_LEVELS.length ? 'Level Berikutnya' : 'Kembali ke Level 1'}
            </button>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-[var(--muted)]">
        Garis biru = cermin pantul. Kotak kuning putus-putus = splitter (memecah 1 sinar jadi 2).
      </p>

      <div className="flex flex-wrap gap-1.5">
        {LASER_LEVELS.map((lv, idx) => (
          <button
            key={lv.id}
            type="button"
            onClick={() => loadLevel(idx)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-xs font-bold transition-colors ${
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
