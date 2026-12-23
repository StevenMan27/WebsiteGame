import { motion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import {
  MAX_ATTEMPTS,
  PEG_COLORS,
  type GuessRow,
  type MastermindPhase,
  type PegColor,
} from './logic';

const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:';
const EASE = 'ease-[var(--ease-out-expo)]';
const ROW_INDEXES: readonly number[] = Array.from({ length: MAX_ATTEMPTS }, (_, i) => i);

interface GameBoardProps {
  readonly slots: number;
  readonly palette: readonly PegColor[];
  readonly secret: readonly number[];
  readonly history: readonly GuessRow[];
  readonly draft: readonly (number | null)[];
  readonly phase: MastermindPhase;
  readonly isDraftFull: boolean;
  readonly allowDuplicates: boolean;
  readonly reducedMotion: boolean;
  readonly spring: Transition;
  readonly onPickColor: (colorId: number) => void;
  readonly onClearSlot: (slotIdx: number) => void;
  readonly onBackspace: () => void;
  readonly onSubmit: () => void;
  readonly onRestart: () => void;
}

function pegOf(colorId: number | null): PegColor | undefined {
  if (colorId === null) return undefined;
  return PEG_COLORS[colorId];
}

export default function GameBoard({
  slots,
  palette,
  secret,
  history,
  draft,
  phase,
  isDraftFull,
  allowDuplicates,
  reducedMotion,
  spring,
  onPickColor,
  onClearSlot,
  onBackspace,
  onSubmit,
  onRestart,
}: GameBoardProps) {
  const revealed = phase !== 'playing';

  return (
    <div className="mx-auto max-w-lg space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)]">
      <div className="flex items-center justify-between rounded-2xl border border-slate-700 bg-gradient-to-r from-[#0B1120] to-[#1E293B] px-4 py-2.5 text-white shadow-inner">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Kode Rahasia</span>
        <div className="flex items-center gap-2" role="group" aria-label="Kode rahasia">
          {secret.map((colorId, idx) => {
            const peg = pegOf(colorId);
            return (
              <motion.div
                key={idx}
                animate={{ rotateY: revealed ? 0 : 180 }}
                transition={spring}
                style={revealed && peg ? { backgroundColor: peg.hex, color: peg.textHex } : undefined}
                aria-hidden="true"
                className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-bold ${
                  revealed ? 'border-white' : 'border-slate-400 bg-slate-800 text-slate-200'
                }`}
              >
                {revealed ? (peg ? peg.id + 1 : 0) : '?'}
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        {ROW_INDEXES.map((rowIdx) => {
          const entry = history[rowIdx];
          const isActive = phase === 'playing' && rowIdx === history.length;
          const pegs: readonly (number | null)[] = entry
            ? entry.guess
            : isActive
              ? draft
              : Array<number | null>(slots).fill(null);

          return (
            <div
              key={rowIdx}
              className={`flex items-center justify-between rounded-xl border px-3 py-1.5 ${
                isActive ? 'border-[var(--accent)] bg-[var(--bg)]' : 'border-[var(--border)]/20 bg-[var(--bg)]/40'
              }`}
            >
              <span className="w-6 font-mono text-xs font-bold tabular-nums text-[var(--muted)]">{rowIdx + 1}</span>
              <div className="flex items-center gap-2">
                {pegs.map((colorId, sIdx) => {
                  const peg = pegOf(colorId);
                  return (
                    <button
                      key={sIdx}
                      type="button"
                      disabled={!isActive}
                      onClick={() => onClearSlot(sIdx)}
                      style={peg ? { backgroundColor: peg.hex, color: peg.textHex } : undefined}
                      aria-label={peg ? `Slot ${sIdx + 1}: ${peg.name}. Tekan untuk menghapus` : `Slot ${sIdx + 1} kosong`}
                      className={`flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border font-mono text-xs font-bold transition-[transform,background-color] duration-150 ${EASE} sm:h-10 sm:w-10 ${
                        peg
                          ? 'border-white/50 shadow-[inset_0_2px_4px_rgba(255,255,255,0.45),0_3px_8px_rgba(15,23,42,0.28)]'
                          : 'border-dashed border-[var(--border)]/70 bg-transparent'
                      } ${isActive && peg ? `${HOVER}scale-105` : ''}`}
                    >
                      {peg ? peg.id + 1 : ''}
                    </button>
                  );
                })}
              </div>
              <div
                className="grid w-[52px] grid-cols-3 gap-1"
                role="img"
                aria-label={entry ? `${entry.feedback.black} hitam, ${entry.feedback.white} putih` : 'Belum ada petunjuk'}
              >
                {Array.from({ length: slots }, (_, pIdx) => {
                  const kind = entry
                    ? pIdx < entry.feedback.black
                      ? 'black'
                      : pIdx < entry.feedback.black + entry.feedback.white
                        ? 'white'
                        : 'empty'
                    : 'empty';
                  return (
                    <span
                      key={pIdx}
                      className={`h-3 w-3 rounded-full border ${
                        kind === 'black'
                          ? 'border-[#0F172A] bg-[#0F172A] dark:border-slate-300'
                          : kind === 'white'
                            ? 'border-[#0F172A] bg-white'
                            : 'border-[var(--border)]/25 bg-transparent'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {phase === 'playing' ? (
        <div className="space-y-2.5 border-t border-[var(--border)]/20 pt-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {palette.map((peg) => {
              const blocked = !allowDuplicates && draft.includes(peg.id);
              return (
                <button
                  key={peg.id}
                  type="button"
                  disabled={blocked}
                  onClick={() => onPickColor(peg.id)}
                  style={{ backgroundColor: peg.hex, color: peg.textHex }}
                  aria-label={`Pilih warna ${peg.name}`}
                  className={`flex h-11 w-11 min-w-[44px] touch-manipulation cursor-pointer items-center justify-center rounded-full border border-white/60 font-mono text-sm font-bold shadow-[inset_0_2px_5px_rgba(255,255,255,0.45),0_4px_10px_rgba(15,23,42,0.25)] transition-[transform,background-color] duration-200 ${EASE} ${HOVER}-translate-y-0.5 ${HOVER}scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  {peg.id + 1}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={onBackspace}
              className={`min-h-[44px] touch-manipulation cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-xs font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] transition-colors duration-150 ${EASE} ${HOVER}bg-[var(--surface)]`}
            >
              Hapus
            </button>
            <button
              type="button"
              disabled={!isDraftFull}
              onClick={onSubmit}
              className={`min-h-[44px] touch-manipulation cursor-pointer rounded-xl bg-[var(--accent)] px-6 text-sm font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-colors duration-150 ${EASE} ${HOVER}bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50`}
            >
              Cek Tebakan
            </button>
          </div>
        </div>
      ) : (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
          className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center shadow-[var(--shadow-sm)]"
        >
          <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--ink)]">
            <TrophyIcon className="h-5 w-5 text-[var(--accent)]" />
            {phase === 'won' ? `Kode Terpecahkan dalam ${history.length} Tebakan!` : 'Kesempatan Habis'}
          </div>
          <button
            type="button"
            onClick={onRestart}
            className={`mt-3 inline-flex min-h-[44px] touch-manipulation cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-colors duration-150 ${EASE} ${HOVER}bg-[var(--accent-hover)]`}
          >
            <ResetIcon className="h-4 w-4" />
            Main Lagi
          </button>
        </motion.div>
      )}
    </div>
  );
}
