import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon } from '../../app/components/Icons';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore, useStorageState } from '../../engine/useStorage';
import GameBoard from './GameBoard';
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
const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:';
const EASE = 'ease-[var(--ease-out-expo)]';
const MODES: readonly MastermindMode[] = ['classic', 'expert'];

function validateWins(raw: unknown): number | null {
  return typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : null;
}

function toCompleteGuess(draft: readonly (number | null)[]): number[] | null {
  const out: number[] = [];
  for (const slot of draft) {
    if (slot === null) return null;
    out.push(slot);
  }
  return out;
}

function statusMessage(phase: MastermindPhase, attempts: number, slots: number): string {
  if (phase === 'won') return `Kode terpecahkan dalam ${attempts} tebakan.`;
  if (phase === 'lost') return `Kesempatan habis. Kode rahasia terdiri dari ${slots} warna.`;
  return `Kesempatan ke-${attempts + 1} dari ${MAX_ATTEMPTS}. Pilih warna lalu tekan Cek Tebakan.`;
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
    if (phase !== 'playing') return;
    const guess = toCompleteGuess(draft);
    if (!guess) return;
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
  }, [draft, history, phase, secret, setWins, slots, sound]);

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

  const toggleDuplicates = useCallback(
    (checked: boolean) => {
      startNewGame(mode, checked);
    },
    [mode, startNewGame],
  );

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
            <span className="font-mono text-xl font-bold tabular-nums">{bestMoves > 0 ? `${bestMoves}x` : '-'}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-0.5"
            role="group"
            aria-label="Pilih mode permainan"
          >
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => startNewGame(m, allowDuplicates)}
                className={`min-h-[44px] touch-manipulation cursor-pointer rounded-lg px-3 text-xs font-bold transition-colors duration-150 ${EASE} ${
                  mode === m
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : `text-[var(--ink)] ${HOVER}bg-[var(--surface)]`
                }`}
              >
                {m === 'classic' ? 'Klasik 4/6' : 'Ahli 5/8'}
              </button>
            ))}
          </div>
          <label className={`inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-bold transition-colors duration-150 ${EASE} ${HOVER}bg-[var(--surface)]`}>
            <input
              type="checkbox"
              checked={allowDuplicates}
              onChange={(e) => toggleDuplicates(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Duplikat
          </label>
          <button
            type="button"
            onClick={() => startNewGame(mode, allowDuplicates)}
            className={`inline-flex min-h-[44px] touch-manipulation cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-colors duration-150 ${EASE} ${HOVER}bg-[var(--accent-hover)]`}
          >
            <ResetIcon className="h-3.5 w-3.5" />
            Kode Baru
          </button>
        </div>
      </div>

      <GameBoard
        slots={slots}
        palette={palette}
        secret={secret}
        history={history}
        draft={draft}
        phase={phase}
        isDraftFull={isDraftFull}
        allowDuplicates={allowDuplicates}
        reducedMotion={reducedMotion}
        spring={spring}
        onPickColor={pickColor}
        onClearSlot={clearSlot}
        onBackspace={backspaceDraft}
        onSubmit={submitGuess}
        onRestart={() => startNewGame(mode, allowDuplicates)}
      />

      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {statusMessage(phase, history.length, slots)}
      </p>
    </div>
  );
}
