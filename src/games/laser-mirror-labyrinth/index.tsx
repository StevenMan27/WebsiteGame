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
        <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          Lv {level.id}/20 — {level.name}
        </span>
        <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">Klik: {clicks}</span>
        <span className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          <TrophyIcon className="h-3.5 w-3.5 text-[#EAB308]" /> {cleared.length}/20
        </span>
        <button type="button" onClick={() => loadLevel(levelIdx)} className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          <ResetIcon className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="relative mx-auto w-full max-w-[460px] overflow-hidden border-2 border-[var(--border)] bg-[#070B14] shadow-[4px_4px_0px_var(--shadow)]">
        <svg viewBox={`0 0 ${BOARD_PX} ${BOARD_PX}`} className="block w-full select-none" role="img" aria-label={`Labirin laser ${level.name}`}>
          {/* Grid lines */}
          {Array.from({ length: GRID_SIZE + 1 }, (_, i) => (
            <g key={i} stroke="#1E293B" strokeWidth="1">
              <line x1={i * CELL} y1={0} x2={i * CELL} y2={BOARD_PX} />
              <line x1={0} y1={i * CELL} x2={BOARD_PX} y2={i * CELL} />
            </g>
          ))}

          {/* Laser beam glow + core */}
          {trace.segments.map((seg, i) => (
            <g key={i} pointerEvents="none">
              <line
                x1={center(seg.x1)} y1={center(seg.y1)}
                x2={center(seg.x2)} y2={center(seg.y2)}
                stroke="rgba(239,68,68,0.35)" strokeWidth="9" strokeLinecap="round"
              />
              <line
                x1={center(seg.x1)} y1={center(seg.y1)}
                x2={center(seg.x2)} y2={center(seg.y2)}
                stroke="#F87171" strokeWidth="3.5" strokeLinecap="round"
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
                    <rect x={x * CELL + 5} y={y * CELL + 5} width={CELL - 10} height={CELL - 10} rx="4" fill="#334155" stroke="#64748B" strokeWidth="2" />
                  )}
                  {cell.kind === 'emitter' && (
                    <g>
                      <rect x={x * CELL + 12} y={y * CELL + 12} width={CELL - 24} height={CELL - 24} rx="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx={cx} cy={cy} r="5" fill="#FEF08A" />
                    </g>
                  )}
                  {cell.kind === 'target' && (
                    <g>
                      <circle cx={cx} cy={cy} r={lit ? 17 : 14} fill={lit ? '#4ADE80' : '#0F172A'} stroke={lit ? '#FFFFFF' : '#4ADE80'} strokeWidth="3" />
                      <circle cx={cx} cy={cy} r="5" fill={lit ? '#FFFFFF' : '#166534'} />
                    </g>
                  )}
                  {cell.kind === 'mirror' && (
                    <g>
                      <line
                        x1={cell.angle === 'slash' ? cx - 17 : cx - 17}
                        y1={cell.angle === 'slash' ? cy + 17 : cy - 17}
                        x2={cell.angle === 'slash' ? cx + 17 : cx + 17}
                        y2={cell.angle === 'slash' ? cy - 17 : cy + 17}
                        stroke="#38BDF8" strokeWidth="6" strokeLinecap="round"
                      />
                    </g>
                  )}
                  {cell.kind === 'splitter' && (
                    <g>
                      <rect x={cx - 18} y={cy - 18} width="36" height="36" rx="4" fill="rgba(250,204,21,0.12)" stroke="#FACC15" strokeWidth="1.5" strokeDasharray="4 3" />
                      <line
                        x1={cx - 15}
                        y1={cell.angle === 'slash' ? cy + 15 : cy - 15}
                        x2={cx + 15}
                        y2={cell.angle === 'slash' ? cy - 15 : cy + 15}
                        stroke="#FACC15" strokeWidth="5" strokeLinecap="round" strokeDasharray="6 4"
                      />
                    </g>
                  )}
                </g>
              );
            }),
          )}
        </svg>

        {trace.allLit && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#070B14]/75 text-white">
            <h2 className="font-display text-3xl font-extrabold text-[#4ADE80]">Semua Sensor Aktif!</h2>
            <p className="font-mono text-sm">Selesai dalam {clicks} klik.</p>
            <button
              type="button"
              onClick={() => loadLevel((levelIdx + 1) % LASER_LEVELS.length)}
              className="border-2 border-white bg-[#2563EB] px-6 py-2.5 font-bold text-white shadow-[4px_4px_0px_#FFFFFF]"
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
            className={`border-2 border-[var(--border)] px-2.5 py-1 font-mono text-xs font-bold ${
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
