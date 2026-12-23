import { useCallback, useRef, useState } from 'react';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { AimCanvas } from './AimCanvas';
import { MODES, computeAimResult } from './logic';
import type { AimMode, AimResult, AimStats } from './logic';

const SLUG = 'aim-trainer-micro';
type Phase = 'menu' | 'playing' | 'done';
type Feedback = 'hit' | 'miss';

const btnBase =
  'min-h-[44px] min-w-[44px] touch-manipulation rounded-xl border px-5 py-2.5 text-sm font-semibold shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] active:scale-[0.97]';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)]">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">{label}</div>
      <div className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">{value}</div>
    </div>
  );
}

export default function AimTrainerMicro() {
  const [mode, setMode] = useState<AimMode>('gridshot');
  const [phase, setPhase] = useState<Phase>('menu');
  const [round, setRound] = useState<number>(0);
  const [hud, setHud] = useState({ hits: 0, shots: 0, left: 0 });
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [result, setResult] = useState<AimResult | null>(null);
  const [best, setBest] = useState<number>(0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const feedbackKeyRef = useRef(0);

  const start = useCallback(() => {
    setHud({ hits: 0, shots: 0, left: 0 });
    setFeedback(null);
    setResult(null);
    setRound((r) => r + 1);
    setPhase('playing');
  }, []);

  const onHud = useCallback((hits: number, shots: number, left: number) => {
    setHud({ hits, shots, left });
  }, []);

  const onFeedback = useCallback((kind: Feedback) => {
    feedbackKeyRef.current += 1;
    setFeedback(kind);
  }, []);

  const onEnd = useCallback(
    (stats: AimStats) => {
      const res = computeAimResult(stats);
      const slug = `${SLUG}-${mode}`;
      const isNew = updateBestScore(slug, res.score);
      updateBestScore(SLUG, res.score);
      setBest(readBestScore(slug)?.value ?? res.score);
      setIsNewBest(isNew);
      setResult(res);
      setPhase('done');
    },
    [mode]
  );

  const modeBest = readBestScore(`${SLUG}-${mode}`)?.value ?? 0;
  const info = MODES.find((m) => m.id === mode);
  const feedbackText =
    feedback === 'hit' ? '✓ Kena! Target terkena.' : feedback === 'miss' ? '✕ Meleset! Tembakan meleset.' : '';

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      {phase === 'menu' && (
        <section className="space-y-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-md)]">
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">Pilih mode</h2>
          <div className="flex flex-wrap gap-2.5">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`${btnBase} ${
                  mode === m.id
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{info?.desc}</p>
          <p className="font-mono text-sm tabular-nums text-[var(--text-secondary)]">
            Skor terbaik mode ini: <strong className="text-[var(--text-primary)]">{modeBest.toFixed(1)}</strong>
          </p>
          <button
            type="button"
            onClick={start}
            className={`${btnBase} border-transparent bg-[var(--accent)] text-[var(--accent-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]`}
          >
            Mulai
          </button>
        </section>
      )}

      {phase === 'playing' && (
        <>
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="flex items-center justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)] shadow-[var(--shadow-sm)]"
          >
            <span>Hit <strong>{hud.hits}</strong></span>
            <span>Tembakan <strong>{hud.shots}</strong></span>
            <span className="rounded-lg bg-[var(--bg-subtle)] px-3 py-1 font-bold">
              {mode === 'precision' ? `Sisa ${hud.left}` : `${hud.left}s`}
            </span>
          </div>
          <p
            key={feedbackKeyRef.current}
            role="status"
            aria-live="polite"
            className={`min-h-[20px] text-xs font-semibold ${
              feedback === 'hit'
                ? 'text-[var(--status-success)]'
                : feedback === 'miss'
                  ? 'text-[var(--status-danger)]'
                  : 'text-[var(--text-secondary)]'
            }`}
          >
            {feedbackText}
          </p>
          <AimCanvas key={round} mode={mode} onHud={onHud} onFeedback={onFeedback} onEnd={onEnd} />
          <button
            type="button"
            onClick={() => setPhase('menu')}
            className={`${btnBase} border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]`}
          >
            Batal
          </button>
        </>
      )}

      {phase === 'done' && result && (
        <section className="space-y-4" role="status" aria-live="polite" aria-atomic="true">
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">Hasil {info?.label}</h2>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Hits / detik" value={result.hitsPerSec.toFixed(2)} />
            <Stat label="Akurasi" value={`${result.accuracy.toFixed(1)}%`} />
            <Stat label="Rata-rata reaksi" value={`${result.avgReactionMs} ms`} />
            <Stat label="Skor" value={result.score.toFixed(1)} />
          </div>
          <p className="flex flex-wrap items-center gap-2 font-mono text-sm tabular-nums text-[var(--text-primary)]">
            <TrophyIcon className="h-4 w-4 text-[#D97706]" aria-hidden="true" /> Terbaik: <strong>{best.toFixed(1)}</strong>
            {isNewBest ? (
              <span className="rounded-full bg-[#047857] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                REKOR BARU
              </span>
            ) : null}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={start}
              className={`${btnBase} inline-flex items-center gap-2 border-transparent bg-[var(--accent)] text-[var(--accent-ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]`}
            >
              <ResetIcon className="h-4 w-4" aria-hidden="true" /> Ulangi
            </button>
            <button
              type="button"
              onClick={() => setPhase('menu')}
              className={`${btnBase} border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-subtle)]`}
            >
              Ganti Mode
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
