import { useCallback, useState } from 'react';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { AimCanvas } from './AimCanvas';
import { MODES, computeAimResult } from './logic';
import type { AimMode, AimResult, AimStats } from './logic';

const SLUG = 'aim-trainer-micro';
type Phase = 'menu' | 'playing' | 'done';

const btn =
  'border-2 border-[var(--border)] px-5 py-2 font-bold shadow-[4px_4px_0px_var(--shadow)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_var(--shadow)]';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-2 border-[var(--border)] bg-[var(--surface)] p-3 shadow-[4px_4px_0px_var(--shadow)]">
      <div className="text-xs uppercase tracking-wider text-[var(--muted)]">{label}</div>
      <div className="font-mono text-2xl font-bold tabular-nums text-[var(--ink)]">{value}</div>
    </div>
  );
}

export default function AimTrainerMicro() {
  const [mode, setMode] = useState<AimMode>('gridshot');
  const [phase, setPhase] = useState<Phase>('menu');
  const [round, setRound] = useState<number>(0);
  const [hud, setHud] = useState({ hits: 0, shots: 0, left: 0 });
  const [result, setResult] = useState<AimResult | null>(null);
  const [best, setBest] = useState<number>(0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const start = useCallback(() => {
    setHud({ hits: 0, shots: 0, left: 0 });
    setResult(null);
    setRound((r) => r + 1);
    setPhase('playing');
  }, []);

  const onHud = useCallback((hits: number, shots: number, left: number) => {
    setHud({ hits, shots, left });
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

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      {phase === 'menu' && (
        <section className="space-y-4 border-2 border-[var(--border)] bg-[var(--surface)] p-5 shadow-[4px_4px_0px_var(--shadow)]">
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Pilih mode</h2>
          <div className="flex flex-wrap gap-3">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`${btn} ${mode === m.id ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface)] text-[var(--ink)]'}`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="text-sm text-[var(--ink)]">{info?.desc}</p>
          <p className="font-mono text-sm tabular-nums text-[var(--ink)]">Skor terbaik mode ini: {modeBest.toFixed(1)}</p>
          <button type="button" onClick={start} className={`${btn} bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]`}>
            Mulai
          </button>
        </section>
      )}

      {phase === 'playing' && (
        <>
          <div className="flex items-center justify-between font-mono tabular-nums text-[var(--ink)]">
            <span>Hit {hud.hits}</span>
            <span>Tembakan {hud.shots}</span>
            <span className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-bold">
              {mode === 'precision' ? `Sisa ${hud.left}` : `${hud.left}s`}
            </span>
          </div>
          <AimCanvas key={round} mode={mode} onHud={onHud} onEnd={onEnd} />
          <button type="button" onClick={() => setPhase('menu')} className="border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-sm font-bold text-[var(--ink)]">
            Batal
          </button>
        </>
      )}

      {phase === 'done' && result && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Hasil {info?.label}</h2>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Hits / detik" value={result.hitsPerSec.toFixed(2)} />
            <Stat label="Akurasi" value={`${result.accuracy.toFixed(1)}%`} />
            <Stat label="Rata-rata reaksi" value={`${result.avgReactionMs} ms`} />
            <Stat label="Skor" value={result.score.toFixed(1)} />
          </div>
          <p className="flex items-center gap-2 font-mono text-sm tabular-nums text-[var(--ink)]">
            <TrophyIcon className="h-4 w-4" /> Terbaik: {best.toFixed(1)}
            {isNewBest ? <span className="bg-[var(--accent)] px-2 text-[var(--accent-ink)]">REKOR BARU</span> : null}
          </p>
          <div className="flex gap-3">
            <button type="button" onClick={start} className={`${btn} flex items-center gap-2 bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]`}>
              <ResetIcon className="h-4 w-4" /> Ulangi
            </button>
            <button type="button" onClick={() => setPhase('menu')} className={`${btn} bg-[var(--surface)] text-[var(--ink)]`}>
              Ganti Mode
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
