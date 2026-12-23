import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { SPRING_TACTILE_PAD, resolveTransition } from '../../engine/motionPresets';
import { usePointer } from '../../engine/usePointer';
import type { SwipeDirection } from '../../engine/usePointer';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { SOKOBAN_LEVELS } from './levels';
import type { SokobanLevel } from './levels';
import { keyOf, parseLevel, tryMove, undoMove } from './logic';
import type { SokobanState } from './logic';

const SLUG = 'sokoban-warehouse';
const FALLBACK_LEVEL: SokobanLevel = SOKOBAN_LEVELS[0] ?? {
  id: 1,
  name: 'Level 1',
  par: 4,
  map: ['#####', '#@$.#', '#####'],
};
const DIR_VEC: Record<SwipeDirection, [number, number]> = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1],
};
const WALL_SHADOW = 'inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -3px 0 rgba(2,6,23,0.38)';
const CRATE_SHADOW = 'inset 0 1px 0 rgba(255,255,255,0.32), inset 0 -3px 0 rgba(120,53,15,0.45), 0 4px 10px rgba(15,23,42,0.22)';
const CRATE_GOAL_SHADOW = 'inset 0 1px 0 rgba(255,255,255,0.36), inset 0 -3px 0 rgba(6,78,59,0.48), 0 0 0 2px rgba(4,120,87,0.4), 0 4px 10px rgba(4,120,87,0.25)';

function validateCleared(raw: unknown): Record<string, number> | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (/^\d+$/.test(k) && typeof v === 'number' && Number.isInteger(v) && v >= 1) out[k] = v;
  }
  return out;
}

export default function SokobanWarehouse() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const spring = resolveTransition(SPRING_TACTILE_PAD, reducedMotion);
  const [bestMovesMap, setBestMovesMap] = useStorageState<Record<string, number>>('soko_best', {}, validateCleared);
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const [state, setState] = useState<SokobanState>(() => parseLevel(SOKOBAN_LEVELS[0] ?? FALLBACK_LEVEL));
  const [bumpTick, setBumpTick] = useState<number>(0);

  const level = SOKOBAN_LEVELS[levelIdx] ?? FALLBACK_LEVEL;
  const clearedCount = Object.keys(bestMovesMap).length;

  const loadLevel = useCallback((idx: number) => {
    const lv = SOKOBAN_LEVELS[idx] ?? FALLBACK_LEVEL;
    setLevelIdx(idx);
    setState(parseLevel(lv));
    sound.click();
  }, [sound]);

  const stepDir = useCallback((dir: SwipeDirection) => {
    const [dr, dc] = DIR_VEC[dir];
    setState((prev) => {
      if (prev.won) return prev;
      const res = tryMove(prev, dr, dc);
      if (!res.moved) {
        setBumpTick((n) => n + 1);
        sound.tone({ frequency: 135, durationSec: 0.05, volume: 0.03, type: 'triangle' });
        return prev;
      }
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
        const landedOnGoal = res.state.boxes.some((b) => res.state.goals.has(keyOf(b.r, b.c)) && !prev.boxes.some((pb) => pb.r === b.r && pb.c === b.c));
        sound.tone({ frequency: landedOnGoal ? 523.25 : 220, durationSec: landedOnGoal ? 0.12 : 0.06, volume: landedOnGoal ? 0.08 : 0.05, type: 'triangle' });
      } else {
        sound.tone({ frequency: 410, durationSec: 0.025, volume: 0.025, type: 'sine' });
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

  const actionBtn =
    'inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97] disabled:opacity-45 [@media(hover:hover)_and_(pointer:fine)]:enabled:hover:bg-[var(--bg-subtle)]';
  const dpadBtn =
    'min-h-[48px] min-w-[48px] touch-manipulation rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-base font-bold text-[var(--text-primary)] shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-100 ease-[var(--ease-out-expo)] active:scale-[0.94] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]';

  return (
    <div className="mx-auto max-w-xl space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-xs font-semibold tabular-nums text-[var(--text-primary)] shadow-[var(--shadow-sm)]">
        <span className="font-mono">Lv {level.id}/25 · {level.name}</span>
        <span className="font-mono text-[var(--text-secondary)]">
          Langkah <strong className="text-[var(--text-primary)]">{state.moves}</strong> (Par {level.par})
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 font-mono">
          <TrophyIcon className="h-3.5 w-3.5 text-[#D97706]" /> {clearedCount}/25
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={state.history.length === 0}
          onClick={() => setState((prev) => undoMove(prev))}
          className={actionBtn}
        >
          Undo (Z)
        </button>
        <button type="button" onClick={() => loadLevel(levelIdx)} className={actionBtn}>
          <ResetIcon className="h-3.5 w-3.5" /> Reset (R)
        </button>
      </div>

      <motion.div
        key={bumpTick}
        initial={false}
        animate={bumpTick > 0 && !reducedMotion ? { x: [0, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.16 }}
        className="relative touch-none select-none overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3 shadow-[var(--shadow-md)]"
        {...bind}
      >
        <div
          className="mx-auto grid w-fit gap-1 rounded-xl bg-[#CBD5E1]/70 p-1.5"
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
                style={isWall ? { boxShadow: WALL_SHADOW } : undefined}
                className={`relative flex h-11 w-11 items-center justify-center rounded-lg sm:h-12 sm:w-12 ${
                  isWall ? 'bg-gradient-to-b from-[#475569] to-[#334155]' : 'bg-[#F8FAFC]'
                }`}
              >
                {isGoal && !isWall && (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 rotate-45 rounded-[4px] border border-[#2563EB] bg-[#BFDBFE]/80"
                  />
                )}
                {isBox && (
                  <motion.span
                    initial={reducedMotion ? false : { scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={spring}
                    style={{ boxShadow: isGoal ? CRATE_GOAL_SHADOW : CRATE_SHADOW }}
                    className={`absolute inset-1 flex items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
                      isGoal ? 'bg-gradient-to-b from-[#059669] to-[#047857] text-white' : 'bg-gradient-to-b from-[#D97706] to-[#B45309] text-[#FEF3C7]'
                    }`}
                  >
                    {isGoal ? 'OK' : ''}
                  </motion.span>
                )}
                {isPlayer && (
                  <motion.span
                    layoutId="sokoban-player"
                    transition={spring}
                    className="absolute inset-1.5 flex items-center justify-center rounded-full bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] shadow-[0_3px_8px_rgba(29,78,216,0.4)]"
                  >
                    <span className="h-2.5 w-2.5 rounded-full bg-white/95 shadow-[inset_0_1px_1px_rgba(15,23,42,0.2)]" />
                  </motion.span>
                )}
              </div>
            );
          })}
        </div>

        <AnimatePresence>
          {state.won && (
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0F172A]/82 p-4 text-center text-white"
            >
              <h2 className="font-display text-3xl font-bold text-[#4ADE80]">Gudang Rapi!</h2>
              <p className="font-mono text-sm tabular-nums text-white/90">
                {state.moves} langkah vs Par {level.par}
                {state.moves <= level.par ? ' · Bintang Par!' : ''}
              </p>
              <button
                type="button"
                onClick={() => loadLevel((levelIdx + 1) % SOKOBAN_LEVELS.length)}
                className="min-h-[44px] touch-manipulation rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-md)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1D4ED8]"
              >
                {levelIdx + 1 < SOKOBAN_LEVELS.length ? 'Level Berikutnya' : 'Kembali ke Level 1'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="mx-auto grid w-44 grid-cols-3 gap-2">
        <div />
        <button type="button" onPointerDown={(e) => { if (e.pointerType !== 'mouse' || e.button === 0) stepDir('up'); }} onClick={(e) => { if (e.detail === 0) stepDir('up'); }} className={dpadBtn} aria-label="Atas">↑</button>
        <div />
        <button type="button" onPointerDown={(e) => { if (e.pointerType !== 'mouse' || e.button === 0) stepDir('left'); }} onClick={(e) => { if (e.detail === 0) stepDir('left'); }} className={dpadBtn} aria-label="Kiri">←</button>
        <button type="button" onPointerDown={(e) => { if (e.pointerType !== 'mouse' || e.button === 0) stepDir('down'); }} onClick={(e) => { if (e.detail === 0) stepDir('down'); }} className={dpadBtn} aria-label="Bawah">↓</button>
        <button type="button" onPointerDown={(e) => { if (e.pointerType !== 'mouse' || e.button === 0) stepDir('right'); }} onClick={(e) => { if (e.detail === 0) stepDir('right'); }} className={dpadBtn} aria-label="Kanan">→</button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SOKOBAN_LEVELS.map((lv, idx) => {
          const best = bestMovesMap[String(lv.id)];
          return (
            <button
              key={lv.id}
              type="button"
              onClick={() => loadLevel(idx)}
              aria-pressed={idx === levelIdx}
              className={`min-h-[44px] min-w-[44px] touch-manipulation rounded-lg border px-2 font-mono text-xs font-bold transition-colors ${
                idx === levelIdx
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                  : best !== undefined
                    ? 'border-[#047857]/40 bg-[#047857] text-white'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]'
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
