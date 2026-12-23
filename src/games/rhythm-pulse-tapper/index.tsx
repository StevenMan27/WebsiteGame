import { useCallback, useState } from 'react';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { RhythmCanvas } from './RhythmCanvas';
import type { RhythmSummary } from './RhythmCanvas';
import { RHYTHM_TRACKS, gradeForAccuracy } from './tracks';
import type { RhythmTrack } from './tracks';

const SLUG = 'rhythm-pulse-tapper';

export default function RhythmPulseTapper() {
  const [phase, setPhase] = useState<'menu' | 'playing' | 'done'>('menu');
  const [track, setTrack] = useState<RhythmTrack>(RHYTHM_TRACKS[0]!);
  const [hud, setHud] = useState({ score: 0, combo: 0, progress: 0 });
  const [summary, setSummary] = useState<RhythmSummary | null>(null);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const startTrack = useCallback((tr: RhythmTrack) => {
    setTrack(tr);
    setHud({ score: 0, combo: 0, progress: 0 });
    setSummary(null);
    setIsNewBest(false);
    setPhase('playing');
  }, []);

  const onHud = useCallback((score: number, combo: number, progress: number) => {
    setHud({ score, combo, progress });
  }, []);

  const onFinish = useCallback((res: RhythmSummary) => {
    setSummary(res);
    const better = updateBestScore(`${SLUG}-${track.id}`, res.score);
    updateBestScore(SLUG, res.score);
    setIsNewBest(better);
    setPhase('done');
  }, [track.id]);

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      {phase === 'menu' && (
        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-md)]">
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Pilih Track</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {RHYTHM_TRACKS.map((tr) => {
              const best = readBestScore(`${SLUG}-${tr.id}`)?.value ?? 0;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => startTrack(tr)}
                  className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-left shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:border-transparent hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] hover:shadow-[var(--shadow-md)]"
                >
                  <div>
                    <div className="font-display text-lg font-extrabold">{tr.label}</div>
                    <div className="font-mono text-xs opacity-75">{tr.notes.length} nada • {tr.durationSec}s</div>
                  </div>
                  <span className="font-mono text-xs font-bold tabular-nums">Best {best}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[var(--muted)]">
            Gunakan tombol keyboard <strong>D, F, J, K</strong> atau ketuk langsung lingkaran di layar.
          </p>
        </section>
      )}

      {phase === 'playing' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold tabular-nums text-[var(--ink)]">
            <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">{track.label}</span>
            <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)]">Skor: {hud.score}</span>
            <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[#2563EB] shadow-[var(--shadow-sm)]">Kombo: {hud.combo}x</span>
            <button type="button" onClick={() => setPhase('menu')} className="cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 shadow-[var(--shadow-sm)] hover:bg-[var(--bg)]">Batal</button>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full border border-[var(--border)] bg-[var(--surface)]">
            <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${Math.round(hud.progress * 100)}%` }} />
          </div>
          <RhythmCanvas track={track} onHud={onHud} onFinish={onFinish} />
        </>
      )}

      {phase === 'done' && summary && (
        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold uppercase text-[var(--muted)]">{track.label}</p>
              <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold text-[var(--ink)]">
                <TrophyIcon className="h-7 w-7 text-[#EAB308]" /> Skor {summary.score}
              </h2>
              {isNewBest && <span className="mt-1 inline-block rounded-full bg-[#FACC15] px-2.5 py-0.5 font-mono text-xs font-extrabold text-[#0F172A]">REKOR BARU!</span>}
            </div>
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] font-display text-5xl font-black text-white shadow-[0_10px_24px_rgba(37,99,235,0.4)]">
              {gradeForAccuracy(summary.accuracy)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums sm:grid-cols-5">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-[var(--ink)]">Akurasi<div className="text-lg font-bold">{summary.accuracy}%</div></div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-[var(--ink)]">Kombo<div className="text-lg font-bold">{summary.maxCombo}x</div></div>
            <div className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7] p-2.5 text-[#14532D]">Perfect<div className="text-lg font-bold">{summary.perfect}</div></div>
            <div className="rounded-xl border border-[#FDE047] bg-[#FEF9C3] p-2.5 text-[#854D0E]">Good<div className="text-lg font-bold">{summary.good}</div></div>
            <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-2.5 text-[#991B1B]">Miss<div className="text-lg font-bold">{summary.miss}</div></div>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => startTrack(track)} className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2.5 font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]">
              <ResetIcon className="h-4 w-4" /> Ulangi
            </button>
            <button type="button" onClick={() => setPhase('menu')} className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] hover:bg-[var(--bg)]">
              Pilih Track Lain
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
