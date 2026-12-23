import { motion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import { EASE_OUT_EXPO, resolveTransition } from '../../engine/motionPresets';
import type { Size, Tile } from './logic';

const PALETTE: Record<number, [string, string]> = {
  2: ['#FFFFFF', '#0F172A'],
  4: ['#DBEAFE', '#0F172A'],
  8: ['#BFDBFE', '#0F172A'],
  16: ['#93C5FD', '#0F172A'],
  32: ['#60A5FA', '#0F172A'],
  64: ['#2563EB', '#FFFFFF'],
  128: ['#1D4ED8', '#FFFFFF'],
  256: ['#1E3A8A', '#FFFFFF'],
  512: ['#FDE68A', '#0F172A'],
  1024: ['#FCD34D', '#0F172A'],
  2048: ['#FBBF24', '#0F172A'],
};

const POP_TRANSITION: Transition = { duration: 0.18, ease: EASE_OUT_EXPO };
const TILE_MOVE_TRANSITION = 'transform 110ms cubic-bezier(0.22, 1, 0.36, 1)';

function colorFor(v: number): [string, string] {
  return PALETTE[v] ?? ['#0F172A', '#FBBF24'];
}

interface Props {
  size: Size;
  tiles: readonly Tile[];
  reducedMotion: boolean;
}

export function Board({ size, tiles, reducedMotion }: Props) {
  const cell = 100 / size;
  const slots = Array.from({ length: size * size }, (_, i) => i);
  const pop = resolveTransition(POP_TRANSITION, reducedMotion);
  return (
    <div
      role="group"
      aria-label={`Papan ${size}x${size}`}
      className="relative aspect-square w-full border border-[var(--border)] bg-[#CBD5E1] shadow-[var(--shadow-sm)]"
    >
      {slots.map((i) => (
        <div
          key={i}
          className="absolute p-[3px]"
          style={{ width: `${cell}%`, height: `${cell}%`, left: `${(i % size) * cell}%`, top: `${Math.floor(i / size) * cell}%` }}
        >
          <div className="h-full w-full bg-[#E2E8F0]" />
        </div>
      ))}
      {tiles.map((t) => {
        const [bg, fg] = colorFor(t.value);
        const digits = String(t.value).length;
        const fs = digits <= 2 ? 'text-2xl sm:text-3xl' : digits === 3 ? 'text-xl sm:text-2xl' : 'text-base sm:text-xl';
        return (
          <div
            key={t.id}
            className="absolute p-[3px]"
            style={{
              width: `${cell}%`,
              height: `${cell}%`,
              left: 0,
              top: 0,
              transform: `translate(${t.c * 100}%, ${t.r * 100}%)`,
              transition: reducedMotion ? 'none' : TILE_MOVE_TRANSITION,
            }}
          >
            <motion.div
              initial={t.fresh && !reducedMotion ? { scale: 0 } : false}
              animate={t.merged && !reducedMotion ? { scale: [1, 1.2, 1] } : { scale: 1 }}
              transition={pop}
              className={`flex h-full w-full items-center justify-center border border-[#0F172A] font-mono font-bold tabular-nums ${fs}`}
              style={{ backgroundColor: bg, color: fg }}
            >
              {t.value}
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
