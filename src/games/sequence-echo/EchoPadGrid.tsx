import { motion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import type { EchoPadConfig, EchoPhase, PadCountMode } from './logic';

export interface PadPulse {
  readonly padId: number;
  readonly seq: number;
  readonly color: string;
}

const PAD_GRADIENT =
  'linear-gradient(162deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.04) 44%, rgba(2,6,23,0.26) 100%)';
const DECK_SHADOW =
  'inset 0 2px 8px rgba(15,23,42,0.12), inset 0 -1px 0 rgba(255,255,255,0.08)';
const PAD_REST_SHADOW =
  'inset 0 1px 0 rgba(255,255,255,0.38), inset 0 -4px 0 rgba(2,6,23,0.3), 0 8px 18px rgba(15,23,42,0.2)';
const PAD_CLS =
  'relative flex min-h-[118px] min-w-[44px] select-none touch-manipulation flex-col items-center justify-center overflow-hidden rounded-2xl border text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed sm:min-h-[140px]';

interface EchoPadGridProps {
  readonly mode: PadCountMode;
  readonly pads: readonly EchoPadConfig[];
  readonly phase: EchoPhase;
  readonly activePad: number | null;
  readonly wrongPad: number | null;
  readonly expectedPad: number | null;
  readonly clearBurst: number;
  readonly pulses: readonly PadPulse[];
  readonly reducedMotion: boolean;
  readonly padSpring: Transition;
  readonly pulseTransition: Transition;
  readonly onPadPress: (padId: number) => void;
}

export default function EchoPadGrid({
  mode,
  pads,
  phase,
  activePad,
  wrongPad,
  expectedPad,
  clearBurst,
  pulses,
  reducedMotion,
  padSpring,
  pulseTransition,
  onPadPress,
}: EchoPadGridProps) {
  return (
    <div style={{ boxShadow: DECK_SHADOW }} className={`mx-auto grid max-w-[560px] gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-3 sm:gap-4 sm:p-4 ${mode === 4 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
      {pads.map((pad) => {
        const isLit = activePad === pad.id;
        const isWrong = wrongPad === pad.id;
        const isExpected = expectedPad === pad.id;
        const isWave = clearBurst > 0;
        const padShadow = isLit
          ? `inset 0 1px 0 rgba(255,255,255,0.52), inset 0 -1px 0 rgba(2,6,23,0.22), 0 0 0 2px rgba(255,255,255,0.9), 0 0 28px ${pad.glowHex}, 0 3px 10px rgba(15,23,42,0.2)`
          : PAD_REST_SHADOW;
        const ringCls = isExpected
          ? 'border-white ring-2 ring-[#047857] ring-offset-2 ring-offset-[var(--bg-subtle)]'
          : isWrong
            ? 'border-dashed border-white opacity-80 ring-2 ring-[#B91C1C] ring-offset-2 ring-offset-[var(--bg-subtle)]'
            : isLit || isWave ? 'border-white/85' : 'border-white/25 opacity-95 [@media(hover:hover)_and_(pointer:fine)]:enabled:hover:opacity-100';
        const padPulses = reducedMotion ? [] : pulses.filter((p) => p.padId === pad.id);
        return (
          <motion.button
            key={pad.id}
            type="button"
            disabled={phase !== 'input'}
            aria-pressed={isLit}
            onPointerDown={(e) => { if (e.pointerType !== 'mouse' || e.button === 0) onPadPress(pad.id); }}
            onClick={(e) => { if (e.detail === 0) onPadPress(pad.id); }}
            animate={reducedMotion ? undefined : { y: isLit ? 3 : 0, scale: isLit ? 0.965 : isWave ? 1.02 : 1 }}
            transition={padSpring}
            style={{ backgroundColor: isLit || isExpected || isWave ? pad.glowHex : pad.baseHex, backgroundImage: PAD_GRADIENT, boxShadow: padShadow }}
            aria-label={`Pad ${pad.label} nada ${pad.note}${isExpected ? ', langkah yang benar' : isWrong ? ', langkah yang salah' : ''}`}
            className={`${PAD_CLS} ${ringCls}`}
          >
            {padPulses.map((p) => (
              <motion.span key={p.seq} aria-hidden="true" initial={{ scale: 0.55, opacity: 0.72 }} animate={{ scale: 1.9, opacity: 0 }} transition={pulseTransition} style={{ boxShadow: `0 0 0 2px ${p.color}` }} className="pointer-events-none absolute h-20 w-20 rounded-full" />
            ))}
            {(isLit || isWave) && (
              <span aria-hidden="true" className="absolute left-2.5 top-2.5 z-10 rounded-md bg-slate-950/85 px-2 py-0.5 text-[11px] font-semibold text-white">
                {isLit ? 'Bunyi' : 'Selesai'}
              </span>
            )}
            {(isExpected || isWrong) && <span className={`absolute right-2.5 top-2.5 z-10 rounded-md px-2 py-0.5 text-[11px] font-semibold text-white ${isExpected ? 'bg-[#047857]' : 'bg-[#B91C1C]'}`}>{isExpected ? 'Benar' : 'Salah'}</span>}
            {/* Scrim keeps text contrast >= 8.5:1 across all pad hues */}
            <span className="relative z-10 rounded-lg bg-slate-950/72 px-3 py-1 font-display text-xl font-bold tracking-tight text-white">{pad.note}</span>
            <span className="relative z-10 mt-1.5 rounded-md bg-slate-950/72 px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-white">{pad.keyHint}{mode === 4 && pad.altKey ? ` / ${pad.altKey.toUpperCase()}` : ''}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
