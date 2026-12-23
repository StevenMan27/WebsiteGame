import { useCallback, useMemo, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore, useStorageState } from '../../engine/useStorage';
import { Board, angleWords } from './Board';
import { LASER_LEVELS, buildGrid } from './levels';
import { traceLasers } from './raycast';
import type { CellState, MirrorAngle, TraceResult } from './raycast';

const SLUG = 'laser-mirror-labyrinth';
const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:';

function validateCleared(raw: unknown): number[] | null {
  if (!Array.isArray(raw)) return null;
  return Array.from(new Set(raw.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= LASER_LEVELS.length)));
}

function hitSummary(grid: CellState[][], prev: TraceResult, next: TraceResult): string {
  if (next.allLit) return 'Semua sensor aktif';
  let totalTargets = 0;
  for (const row of grid) {
    for (const cell of row) {
      if (cell.kind === 'target') totalTargets += 1;
    }
  }
  const newlyLit = [...next.litTargets].filter((key) => !prev.litTargets.has(key));
  if (newlyLit.length > 0) return `Sinar mengenai sensor baru (${next.litTargets.size}/${totalTargets} sensor)`;
  if (next.litTargets.size < prev.litTargets.size) return `Sensor tidak lagi terkena sinar (${next.litTargets.size}/${totalTargets} sensor)`;
  return `Sinar aktif (${next.litTargets.size}/${totalTargets} sensor)`;
}

export default function LaserMirrorLabyrinth() {
  const sound = useSound();
  const { reducedMotion } = useAppContext();
  const [cleared, setCleared] = useStorageState<number[]>('laser_cleared', [], validateCleared);
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const [grid, setGrid] = useState<CellState[][]>(() => buildGrid(LASER_LEVELS[0]!, false));
  const [clicks, setClicks] = useState<number>(0);
  const [bestCount, setBestCount] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const [announcement, setAnnouncement] = useState<string>('');

  const level = LASER_LEVELS[levelIdx] ?? LASER_LEVELS[0]!;
  const trace = useMemo(() => traceLasers(grid), [grid]);

  const loadLevel = useCallback((idx: number) => {
    const lv = LASER_LEVELS[idx] ?? LASER_LEVELS[0]!;
    setLevelIdx(idx);
    setGrid(buildGrid(lv, false));
    setClicks(0);
    setAnnouncement(`Level ${lv.id}, ${lv.name}. Papan diacak ulang.`);
    sound.click();
  }, [sound]);

  const rotateCell = useCallback((x: number, y: number) => {
    const cur = grid[y]?.[x];
    if (!cur || (cur.kind !== 'mirror' && cur.kind !== 'splitter')) return;
    const nextAngle: MirrorAngle = cur.angle === 'slash' ? 'backslash' : 'slash';
    const next = grid.map((row, ry) =>
      row.map((cell, rx) =>
        rx === x && ry === y ? { ...cell, angle: nextAngle } : cell,
      ),
    );
    setGrid(next);
    setClicks((c) => c + 1);
    const nextTrace = traceLasers(next);
    const kindLabel = cur.kind === 'splitter' ? 'Splitter' : 'Cermin';
    const detail = `${kindLabel} baris ${y + 1} kolom ${x + 1} diputar ke ${angleWords(nextAngle)}. ${hitSummary(next, trace, nextTrace)}.`;
    if (nextTrace.allLit) {
      const nextCleared = cleared.includes(level.id) ? cleared : [...cleared, level.id];
      setCleared(nextCleared);
      updateBestScore(SLUG, nextCleared.length);
      setBestCount(Math.max(bestCount, nextCleared.length));
      sound.milestone();
      setAnnouncement(`${detail} Level ${level.id} selesai.`);
    } else {
      sound.tone({ frequency: 660, durationSec: 0.04, volume: 0.035, type: 'triangle' });
      setAnnouncement(detail);
    }
  }, [bestCount, cleared, grid, level.id, setCleared, sound, trace]);

  const nextLabel = levelIdx + 1 < LASER_LEVELS.length ? 'Level Berikutnya' : 'Kembali ke Level 1';

  return (
    <div className="mx-auto max-w-2xl space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold tabular-nums text-[var(--ink)]">
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">
          Lv {level.id}/20 - {level.name}
        </span>
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">Klik: {clicks}</span>
        <span className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">
          <TrophyIcon className="h-3.5 w-3.5 text-[#EAB308]" /> {cleared.length}/20
        </span>
        <button
          type="button"
          onClick={() => loadLevel(levelIdx)}
          className="flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)] transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg)]"
        >
          <ResetIcon className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">{announcement}</span>

      <Board
        level={level}
        grid={grid}
        trace={trace}
        clicks={clicks}
        nextLabel={nextLabel}
        reducedMotion={reducedMotion}
        onRotate={rotateCell}
        onNext={() => loadLevel((levelIdx + 1) % LASER_LEVELS.length)}
      />

      <p className="text-center text-xs text-[var(--muted)]">
        Garis biru = cermin pantul. Kotak kuning putus-putus = splitter (memecah 1 sinar jadi 2). Tanda centang pada sensor berarti sensor aktif.
      </p>
      <p className="text-center text-xs text-[var(--muted)]">
        Tekan Enter atau tombol panah kiri dan kanan pada cermin untuk memutar. Cermin menampilkan tanda / atau \ sesuai arah pantul.
      </p>

      <div className="flex flex-wrap gap-1.5">
        {LASER_LEVELS.map((lv, idx) => {
          const isCurrent = idx === levelIdx;
          const isCleared = cleared.includes(lv.id);
          return (
            <button
              key={lv.id}
              type="button"
              onClick={() => loadLevel(idx)}
              aria-label={`Level ${lv.id}${isCleared ? ', selesai' : ''}${isCurrent ? ', sedang dimainkan' : ''}`}
              aria-pressed={isCurrent}
              className={`min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-xs font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none ${
                isCurrent ? 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)]' : isCleared ? `border-[#86EFAC] bg-[#DCFCE7] text-[#14532D] ${HOVER}hover:bg-[#BBF7D0]` : `border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] ${HOVER}hover:bg-[var(--bg)]`
              }`}
            >
              {isCleared ? `${lv.id} \u2713` : lv.id}
            </button>
          );
        })}
      </div>
      <span className="sr-only">{`Skor terbaik: ${bestCount} level selesai.`}</span>
    </div>
  );
}
