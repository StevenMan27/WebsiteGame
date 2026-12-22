import { useCallback, useEffect, useState } from 'react';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { usePointer } from '../../engine/usePointer';
import type { SwipeDirection } from '../../engine/usePointer';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { SOKOBAN_LEVELS } from './levels';
import { keyOf, parseLevel, tryMove, undoMove } from './logic';
import type { SokobanState } from './logic';

const SLUG = 'sokoban-warehouse';
const DIR_VEC: Record<SwipeDirection, [number, number]> = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1],
};

function validateCleared(raw: unknown): Record<string, number> | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (/^\d+$/.test(k) && typeof v === 'number' && Number.isInteger(v) && v >= 1) out[k] = v;
  }
  return out;
}

export default function SokobanWarehouse() {
  const sound = useSound();
  const [bestMovesMap, setBestMovesMap] = useStorageState<Record<string, number>>('soko_best', {}, validateCleared);
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const [state, setState] = useState<SokobanState>(() => parseLevel(SOKOBAN_LEVELS[0]!));

  const level = SOKOBAN_LEVELS[levelIdx] ?? SOKOBAN_LEVELS[0]!;
  const clearedCount = Object.keys(bestMovesMap).length;

  const loadLevel = useCallback((idx: number) => {
    const lv = SOKOBAN_LEVELS[idx] ?? SOKOBAN_LEVELS[0]!;
    setLevelIdx(idx);
    setState(parseLevel(lv));
    sound.click();
  }, [sound]);

  const stepDir = useCallback((dir: SwipeDirection) => {
    const [dr, dc] = DIR_VEC[dir];
    setState((prev) => {
      const res = tryMove(prev, dr, dc);
      if (!res.moved) return prev;
      if (res.state.won) {
        const key = String(level.id);
        const old = bestMovesMap[key];
        const nextMap = old === undefined || res.state.moves < old ? { ...bestMovesMap, [key]: res.state.moves } : bestMovesMap;
        if (nextMap !== bestMovesMap) {
          setBestMovesMap(nextMap);
          updateBestScore(SLUG, Object.keys(nextMap).length);
        }
        sound.milestone();
      } else if (res.pushed) {
        sound.tone({ frequency: 240, durationSec: 0.05, volume: 0.04, type: 'square' });
      } else {
        sound.tone({ frequency: 420, durationSec: 0.025, volume: 0.025, type: 'triangle' });
      }
      return res.state;
    });
  }, [bestMovesMap, level.id, setBestMovesMap, sound]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if (k === 'ArrowUp' || k === 'w' || k === 'W') { e.preventDefault(); stepDir('up'); }
      else if (k === 'ArrowDown' || k === 's' || k === 'S') { e.preventDefault(); stepDir('down'); }
      else if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); stepDir('left'); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); stepDir('right'); }
      else if (k === 'z' || k === 'Z') { setState((prev) => undoMove(prev)); }
      else if (k === 'r' || k === 'R') { loadLevel(levelIdx); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [levelIdx, loadLevel, stepDir]);

  const { bind } = usePointer({ swipeThreshold: 22, onSwipe: (dir) => stepDir(dir) });

  const dpadBtn = 'border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-mono text-sm font-extrabold text-[var(--ink)] shadow-[3px_3px_0px_var(--shadow)] active:translate-y-[1px]';

  return (
    <div className="mx-auto max-w-xl space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold tabular-nums text-[var(--ink)]">
        <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          Lv {level.id}/25 — {level.name}
        </span>
        <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          Langkah: {state.moves} (Par {level.par})
        </span>
        <span className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1">
          <TrophyIcon className="h-3.5 w-3.5 text-[#EAB308]" /> {clearedCount}/25
        </span>
      </div>

      <div className="flex gap-2">
        <button type="button" disabled={state.history.length === 0} onClick={() => setState((prev) => undoMove(prev))} className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] shadow-[2px_2px_0px_var(--shadow)] disabled:opacity-40">
          Undo (Z)
        </button>
        <button type="button" onClick={() => loadLevel(levelIdx)} className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] shadow-[2px_2px_0px_var(--shadow)]">
          <ResetIcon className="h-3.5 w-3.5" /> Reset (R)
        </button>
      </div>

      <div className="relative touch-none select-none overflow-hidden border-2 border-[var(--border)] bg-[#CBD5E1] p-2 shadow-[4px_4px_0px_var(--shadow)]" {...bind}>
        <div
          className="mx-auto grid w-fit gap-0.5"
          style={{ gridTemplateColumns: `repeat(${state.cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: state.rows * state.cols }, (_, idx) => {
            const r = Math.floor(idx / state.cols);
            const c = idx % state.cols;
            const k = keyOf(r, c);
            const isWall = state.walls.has(k);
            const isGoal = state.goals.has(k);
            const isBox = state.boxes.some((b) => b.r === r && b.c === c);
            const isPlayer = state.player.r === r && state.player.c === c;
            return (
              <div
                key={k}
                className={`relative flex h-11 w-11 items-center justify-center sm:h-12 sm:w-12 ${
                  isWall ? 'border-2 border-[#0F172A] bg-[#334155]' : 'bg-[#F8FAFC]'
                }`}
              >
                {isGoal && !isWall && (
                  <span className="h-5 w-5 rounded-full border-2 border-[#2563EB] bg-[#93C5FD]/60" />
                )}
                {isBox && (
                  <span
                    className={`absolute inset-1.5 flex items-center justify-center border-2 border-[#0F172A] font-mono text-xs font-black ${
                      isGoal ? 'bg-[#16A34A] text-white' : 'bg-[#D97706] text-[#FEF3C7]'
                    }`}
                  >
                    X
                  </span>
                )}
                {isPlayer && (
                  <span className="absolute inset-2 flex items-center justify-center rounded-md border-2 border-[#0F172A] bg-[#2563EB]">
                    <span className="h-2 w-2 rounded-full bg-white" />
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {state.won && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0F172A]/80 text-white">
            <h2 className="font-display text-3xl font-extrabold text-[#4ADE80]">Gudang Rapi!</h2>
            <p className="font-mono text-sm">
              {state.moves} langkah vs Par {level.par}
              {state.moves <= level.par ? ' — BINTANG PAR!' : ''}
            </p>
            <button
              type="button"
              onClick={() => loadLevel((levelIdx + 1) % SOKOBAN_LEVELS.length)}
              className="border-2 border-white bg-[#2563EB] px-6 py-2.5 font-bold text-white shadow-[4px_4px_0px_#FFFFFF]"
            >
              {levelIdx + 1 < SOKOBAN_LEVELS.length ? 'Level Berikutnya' : 'Kembali ke Level 1'}
            </button>
          </div>
        )}
      </div>

      {/* Virtual D-Pad for Mobile */}
      <div className="mx-auto grid w-48 grid-cols-3 gap-1.5">
        <div />
        <button type="button" onClick={() => stepDir('up')} className={dpadBtn} aria-label="Atas">↑</button>
        <div />
        <button type="button" onClick={() => stepDir('left')} className={dpadBtn} aria-label="Kiri">←</button>
        <button type="button" onClick={() => stepDir('down')} className={dpadBtn} aria-label="Bawah">↓</button>
        <button type="button" onClick={() => stepDir('right')} className={dpadBtn} aria-label="Kanan">→</button>
      </div>

      <div className="flex flex-wrap gap-1">
        {SOKOBAN_LEVELS.map((lv, idx) => {
          const best = bestMovesMap[String(lv.id)];
          return (
            <button
              key={lv.id}
              type="button"
              onClick={() => loadLevel(idx)}
              className={`border-2 border-[var(--border)] px-2 py-1 font-mono text-[11px] font-bold ${
                idx === levelIdx ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : best !== undefined ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[var(--surface)] text-[var(--ink)]'
              }`}
            >
              {lv.id}
            </button>
          );
        })}
      </div>
    </div>
  );
}
