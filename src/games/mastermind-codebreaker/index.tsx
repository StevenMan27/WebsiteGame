import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore, useStorageState } from '../../engine/useStorage';
import {
  MAX_ATTEMPTS,
  PEG_COLORS,
  type GuessRow,
  type MastermindMode,
  type MastermindPhase,
  evaluateGuess,
  generateSecret,
  getModeConfig,
} from './logic';

const SLUG = 'mastermind-codebreaker';

function validateWins(raw: unknown): number | null {
  return typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : null;
}

export default function MastermindCodebreaker() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const spring = resolveTransition(SPRING_SNAPPY, reducedMotion);

  const [mode, setMode] = useState<MastermindMode>('classic');
  const [allowDuplicates, setAllowDuplicates] = useState<boolean>(false);
  const [secret, setSecret] = useState<number[]>(() => generateSecret('classic', false));
  const [history, setHistory] = useState<GuessRow[]>([]);
  const [draft, setDraft] = useState<(number | null)[]>(() => [null, null, null, null]);
  const [phase, setPhase] = useState<MastermindPhase>('playing');
  const [bestMoves, setBestMoves] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const [wins, setWins] = useStorageState<number>('mastermind_wins', 0, validateWins);

  const { slots, colorCount } = useMemo(() => getModeConfig(mode), [mode]);
  const palette = useMemo(() => PEG_COLORS.slice(0, colorCount), [colorCount]);
  const isDraftFull = draft.every((v) => v !== null);

  const startNewGame = useCallback(
    (nextMode: MastermindMode = mode, nextDup: boolean = allowDuplicates) => {
      sound.click();
      const cfg = getModeConfig(nextMode);
      setMode(nextMode);
      setAllowDuplicates(nextDup);
      setSecret(generateSecret(nextMode, nextDup));
      setHistory([]);
      setDraft(Array<number | null>(cfg.slots).fill(null));
      setPhase('playing');
    },
    [allowDuplicates, mode, sound],
  );

  const pickColor = useCallback(
    (colorId: number) => {
      if (phase !== 'playing') return;
      if (!allowDuplicates && draft.includes(colorId)) {
        sound.error();
        return;
      }
      const emptyIdx = draft.indexOf(null);
      if (emptyIdx === -1) return;
      sound.click();
      const next = [...draft];
      next[emptyIdx] = colorId;
      setDraft(next);
    },
    [allowDuplicates, draft, phase, sound],
  );

  const clearSlot = useCallback(
    (slotIdx: number) => {
      if (phase !== 'playing' || draft[slotIdx] === null) return;
      sound.click();
      const next = [...draft];
      next[slotIdx] = null;
      setDraft(next);
    },
    [draft, phase, sound],
  );

  const backspaceDraft = useCallback(() => {
    if (phase !== 'playing') return;
    for (let i = draft.length - 1; i >= 0; i--) {
      if (draft[i] !== null) {
        const next = [...draft];
        next[i] = null;
        setDraft(next);
        return;
      }
    }
  }, [draft, phase]);

  const submitGuess = useCallback(() => {
    if (phase !== 'playing' || !isDraftFull) return;
    const guess = draft as number[];
    const feedback = evaluateGuess(secret, guess);
    const nextHistory = [...history, { guess, feedback }];
    setHistory(nextHistory);
    setDraft(Array<number | null>(slots).fill(null));

    if (feedback.black === slots) {
      sound.milestone();
      setPhase('won');
      setWins((prev) => prev + 1);
      updateBestScore(SLUG, nextHistory.length, { mode: 'lower', label: `${nextHistory.length} tebakan` });
      setBestMoves(readBestScore(SLUG)?.value ?? nextHistory.length);
      return;
    }

    if (nextHistory.length >= MAX_ATTEMPTS) {
      sound.error();
      setPhase('lost');
      return;
    }

    sound.tone({ frequency: 340 + feedback.black * 70, durationSec: 0.08, volume: 0.1, type: 'triangle' });
  }, [draft, history, isDraftFull, phase, secret, setWins, slots, sound]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (phase !== 'playing' || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      const num = Number(event.key);
      if (/^[1-8]$/.test(event.key) && num >= 1 && num <= colorCount) {
        event.preventDefault();
        pickColor(num - 1);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        backspaceDraft();
      } else if (event.key === 'Enter' && isDraftFull) {
        event.preventDefault();
        submitGuess();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [backspaceDraft, colorCount, isDraftFull, phase, pickColor, submitGuess]);

  const rows = Array.from({ length: MAX_ATTEMPTS }, (_, i) => i);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Percobaan</span>
            <span className="font-mono text-xl font-bold tabular-nums">{history.length}/{MAX_ATTEMPTS}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Menang</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--accent)]">{wins}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Terbaik</span>
            <span className="font-mono text-xl font-bold tabular-nums">{bestMoves > 0 ? `${bestMoves}×` : '-'}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-0.5">
            {(['classic', 'expert'] as const).map((m) => (
              <button key={m} type="button" onClick={() => startNewGame(m, allowDuplicates)}
                className={`min-h-[34px] cursor-pointer rounded-lg px-3 text-xs font-bold transition-colors ${mode === m ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'text-[var(--ink)] hover:bg-[var(--surface)]'}`}>
                {m === 'classic' ? 'Klasik 4/6' : 'Ahli 5/8'}
              </button>
            ))}
          </div>
          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-bold">
            <input type="checkbox" checked={allowDuplicates} onChange={(e) => startNewGame(mode, e.target.checked)} className="accent-[var(--accent)]" />
            Duplikat
          </label>
          <button type="button" onClick={() => startNewGame(mode, allowDuplicates)}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--accent-hover)]">
            <ResetIcon className="h-3.5 w-3.5" />
            Kode Baru
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-lg space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)]">
        <div className="flex items-center justify-between rounded-2xl border border-slate-700/60 bg-gradient-to-r from-[#0B1120] to-[#1E293B] px-4 py-2.5 text-white shadow-inner">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Kode Rahasia</span>
          <div className="flex items-center gap-2">
            {secret.map((colorId, idx) => {
              const peg = PEG_COLORS[colorId];
              const revealed = phase !== 'playing';
              return (
                <motion.div key={idx} animate={{ rotateY: revealed ? 0 : 180 }} transition={spring}
                  style={revealed ? { backgroundColor: peg?.hex } : undefined}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold ${
                    revealed ? 'border-white' : 'border-slate-500 bg-slate-800 text-slate-300'
                  }`}>
                  {revealed ? (peg?.id ?? 0) + 1 : '?'}
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          {rows.map((rowIdx) => {
            const entry = history[rowIdx];
            const isActive = phase === 'playing' && rowIdx === history.length;
            const pegs = entry ? entry.guess : isActive ? draft : Array<number | null>(slots).fill(null);

            return (
              <div key={rowIdx} className={`flex items-center justify-between rounded-xl border-2 px-3 py-1.5 ${
                isActive ? 'border-[var(--accent)] bg-[var(--bg)]' : 'border-[var(--border)]/20 bg-[var(--bg)]/40'
              }`}>
                <span className="w-6 font-mono text-xs font-bold tabular-nums text-[var(--muted)]">{rowIdx + 1}</span>
                <div className="flex items-center gap-2">
                  {pegs.map((colorId, sIdx) => {
                    const peg = colorId !== null ? PEG_COLORS[colorId] : undefined;
                    return (
                      <button key={sIdx} type="button" disabled={!isActive} onClick={() => clearSlot(sIdx)}
                        style={peg ? { backgroundColor: peg.hex, color: peg.textHex } : undefined}
                        aria-label={peg ? `Slot ${sIdx + 1}: ${peg.name}` : `Slot ${sIdx + 1} kosong`}
                        className={`flex h-9 w-9 items-center justify-center rounded-full border font-mono text-xs font-bold transition-all sm:h-10 sm:w-10 ${
                          peg ? 'border-white/50 shadow-[inset_0_2px_4px_rgba(255,255,255,0.45),0_3px_8px_rgba(15,23,42,0.28)]' : 'border-dashed border-[var(--border)]/60 bg-transparent'
                        } ${isActive ? 'cursor-pointer hover:scale-105' : 'cursor-default'}`}>
                        {peg ? peg.id + 1 : ''}
                      </button>
                    );
                  })}
                </div>
                <div className="grid w-[52px] grid-cols-3 gap-1" aria-label={entry ? `${entry.feedback.black} hitam, ${entry.feedback.white} putih` : undefined}>
                  {Array.from({ length: slots }, (_, pIdx) => {
                    const kind = entry
                      ? pIdx < entry.feedback.black ? 'black' : pIdx < entry.feedback.black + entry.feedback.white ? 'white' : 'empty'
                      : 'empty';
                    return (
                      <span key={pIdx} className={`h-3 w-3 rounded-full border ${
                        kind === 'black' ? 'border-[#0F172A] bg-[#0F172A] dark:border-slate-300'
                          : kind === 'white' ? 'border-[#0F172A] bg-white'
                            : 'border-[var(--border)]/25 bg-transparent'
                      }`} />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {phase === 'playing' ? (
          <div className="space-y-2.5 border-t-2 border-[var(--border)]/20 pt-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {palette.map((peg) => {
                const blocked = !allowDuplicates && draft.includes(peg.id);
                return (
                  <button key={peg.id} type="button" disabled={blocked} onClick={() => pickColor(peg.id)}
                    style={{ backgroundColor: peg.hex, color: peg.textHex }}
                    aria-label={`Pilih warna ${peg.name}`}
                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/50 font-mono text-sm font-bold shadow-[inset_0_2px_5px_rgba(255,255,255,0.45),0_4px_10px_rgba(15,23,42,0.25)] transition-transform hover:-translate-y-0.5 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30">
                    {peg.id + 1}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-center gap-2">
              <button type="button" onClick={backspaceDraft}
                className="min-h-[42px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-xs font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] hover:bg-[var(--surface)]">
                Hapus
              </button>
              <button type="button" disabled={!isDraftFull} onClick={submitGuess}
                className="min-h-[42px] cursor-pointer rounded-xl bg-[var(--accent)] px-6 text-sm font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-45">
                Cek Tebakan
              </button>
            </div>
          </div>
        ) : (
          <motion.div initial={reducedMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={spring}
            className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center shadow-[var(--shadow-sm)]">
            <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--ink)]">
              <TrophyIcon className="h-5 w-5 text-[var(--accent)]" />
              {phase === 'won' ? `Kode Terpecahkan dalam ${history.length} Tebakan!` : 'Kesempatan Habis'}
            </div>
            <button type="button" onClick={() => startNewGame(mode, allowDuplicates)}
              className="mt-3 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]">
              <ResetIcon className="h-4 w-4" />
              Main Lagi
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
