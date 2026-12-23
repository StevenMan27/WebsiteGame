import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { DownloadIcon, ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { drawRoundedRect, renderAndExportPng } from '../../engine/exportCanvasPng';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { TrackSceneSvg } from './TrackSceneSvg';
import { TROLLEY_DILEMMAS } from './data';
import {
  EMPTY_PROGRESS,
  computeMoralProfile,
  validateProgress,
} from './logic';
import type { DecisionSide, TrolleyProgress } from './logic';

const SLUG = 'absurd-trolley-problems';
const BTN_BASE = 'min-h-[44px] touch-manipulation cursor-pointer';
const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:hover:';

export default function AbsurdTrolleyProblems() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [progress, setProgress, resetSaved] = useStorageState<TrolleyProgress>(
    `state_${SLUG}`,
    EMPTY_PROGRESS,
    validateProgress,
  );
  const [decision, setDecision] = useState<DecisionSide | null>(null);
  const [locked, setLocked] = useState<boolean>(false);
  const [showOutcome, setShowOutcome] = useState<boolean>(false);
  const lockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    };
  }, []);

  const total = TROLLEY_DILEMMAS.length;
  const isFinished = progress.index >= total;
  const dilemma = TROLLEY_DILEMMAS[Math.min(progress.index, total - 1)]!;
  const profile = useMemo(() => computeMoralProfile(progress.choices), [progress.choices]);

  const choose = useCallback(
    (side: DecisionSide) => {
      if (locked || isFinished || decision !== null) return;
      setDecision(side);
      setLocked(true);
      sound.tone({
        frequency: side === 'branch' ? 520 : 280,
        endFrequency: side === 'branch' ? 660 : 210,
        durationSec: 0.25,
        volume: 0.05,
        type: 'sawtooth',
      });
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
      lockTimerRef.current = window.setTimeout(() => {
        setLocked(false);
        setShowOutcome(true);
      }, reducedMotion ? 120 : 1200);
    },
    [decision, isFinished, locked, reducedMotion, sound],
  );

  const nextLevel = useCallback(() => {
    if (!decision) return;
    const nextChoices = [...progress.choices.slice(0, progress.index), decision];
    const nextIndex = progress.index + 1;
    setProgress({ index: nextIndex, choices: nextChoices });
    updateBestScore(SLUG, nextIndex);
    setDecision(null);
    setShowOutcome(false);
    sound.click();
  }, [decision, progress.choices, progress.index, setProgress, sound]);

  const restartAll = useCallback(() => {
    if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    resetSaved();
    setDecision(null);
    setLocked(false);
    setShowOutcome(false);
    sound.click();
  }, [resetSaved, sound]);

  const exportCard = useCallback(async () => {
    await renderAndExportPng(900, 520, 'profil-moral-trolley', (ctx, w, h) => {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#E2E8F0';
      drawRoundedRect(ctx, 36, 40, w - 72, h - 72, 24);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, 36, 36, w - 72, h - 72, 24);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#CBD5E1';
      ctx.stroke();

      ctx.fillStyle = '#2563EB';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillText('ABSURD TROLLEY PROBLEMS - 28 LEVEL', 78, 96);

      ctx.fillStyle = '#0F172A';
      ctx.font = '800 44px "Space Grotesk", sans-serif';
      ctx.fillText(profile.title, 78, 162);

      ctx.fillStyle = '#475569';
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(profile.description.slice(0, 62), 78, 210);
      if (profile.description.length > 62) {
        ctx.fillText(profile.description.slice(62), 78, 240);
      }

      const items: readonly [string, string][] = [
        ['TARIK TUAS', `${profile.pullRate}%`],
        ['UTILITARIAN', `${profile.counts.utilitarian}`],
        ['PRINSIP', `${profile.counts.deontologist}`],
        ['PRAGMATIS', `${profile.counts.pragmatist}`],
      ];
      items.forEach(([label, val], i) => {
        const bx = 78 + i * 185;
        ctx.fillStyle = '#EFF6FF';
        drawRoundedRect(ctx, bx, 290, 165, 110, 16);
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#BFDBFE';
        ctx.stroke();
        ctx.fillStyle = '#475569';
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.fillText(label, bx + 16, 326);
        ctx.fillStyle = '#0F172A';
        ctx.font = '800 34px "JetBrains Mono", monospace';
        ctx.fillText(val, bx + 16, 376);
      });
    });
    sound.success();
  }, [profile, sound]);

  if (isFinished) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 p-4">
        <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
            28 / 28 Dilema Selesai
          </p>
          <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold text-[var(--ink)]">
            <TrophyIcon className="h-7 w-7 text-[#EAB308]" />
            {profile.title}
          </h2>
          <p className="text-base text-[var(--ink)]">{profile.description}</p>
          <div className="grid grid-cols-2 gap-3 font-mono tabular-nums sm:grid-cols-4">
            {[
              ['Tarik Tuas', `${profile.pullRate}%`],
              ['Utilitarian', `${profile.counts.utilitarian}`],
              ['Prinsip', `${profile.counts.deontologist}`],
              ['Chaos', `${profile.counts.chaos}`],
            ].map(([lbl, val]) => (
              <div key={lbl} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-[var(--ink)]">
                <div className="text-[11px] uppercase text-[var(--muted)]">{lbl}</div>
                <div className="text-2xl font-bold">{val}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => void exportCard()}
              className={`${BTN_BASE} flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-colors ${HOVER}bg-[var(--accent-hover)]`}
            >
              <DownloadIcon className="h-4 w-4" /> Export Kartu PNG
            </button>
            <button
              type="button"
              onClick={restartAll}
              className={`${BTN_BASE} flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] transition-colors ${HOVER}bg-[var(--bg)]`}
            >
              <ResetIcon className="h-4 w-4" /> Ulangi 28 Level
            </button>
          </div>
        </section>
      </div>
    );
  }

  const picked = decision === 'branch' ? dilemma.branch : decision === 'straight' ? dilemma.straight : null;
  const pullPct = dilemma.branch.pullPct;
  const straightPct = 100 - pullPct;

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-xs font-bold tabular-nums text-[var(--ink)] shadow-[var(--shadow-sm)]">
          Level {dilemma.id} / {total}
        </span>
        <div
          className="h-2.5 flex-1 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--surface)]"
          role="progressbar"
          aria-label="Kemajuan dilema"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={progress.index}
        >
          <div
            className="h-full w-full origin-left rounded-full bg-[var(--accent)] transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${total > 0 ? progress.index / total : 0})` }}
          />
        </div>
        <button
          type="button"
          onClick={restartAll}
          className={`${BTN_BASE} flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] transition-colors ${HOVER}bg-[var(--bg)]`}
        >
          <ResetIcon className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <section className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] sm:p-5">
        <h2 className="font-display text-2xl font-bold text-[var(--ink)]">{dilemma.title}</h2>
        <p className="text-sm leading-relaxed text-[var(--ink)] sm:text-base">{dilemma.prompt}</p>
        <TrackSceneSvg dilemma={dilemma} decision={decision} reducedMotion={reducedMotion} />

        {!showOutcome ? (
          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            <button
              type="button"
              disabled={locked || decision !== null}
              onClick={() => choose('straight')}
              className={`${BTN_BASE} rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-left font-bold text-[#0F172A] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] ${HOVER}-translate-y-0.5 ${HOVER}bg-[#FEE2E2] ${HOVER}shadow-[var(--shadow-md)] disabled:opacity-50`}
            >
              <div className="font-mono text-xs uppercase text-[#B91C1C]">Jalur Lurus</div>
              <div className="text-lg">{dilemma.straight.label}</div>
            </button>
            <button
              type="button"
              disabled={locked || decision !== null}
              onClick={() => choose('branch')}
              className={`${BTN_BASE} rounded-xl bg-[var(--accent)] px-4 py-3 text-left font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] ${HOVER}-translate-y-0.5 ${HOVER}bg-[var(--accent-hover)] ${HOVER}shadow-[var(--shadow-md)] disabled:opacity-50`}
            >
              <div className="font-mono text-xs uppercase opacity-90">Jalur Cabang</div>
              <div className="text-lg">{dilemma.branch.label}</div>
            </button>
          </div>
        ) : (
          <div
            className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
            role="status"
            aria-live="polite"
          >
            <p className="font-bold text-[var(--ink)]">{picked?.outcome}</p>
            <p className="text-sm text-[var(--muted)]">{dilemma.insight}</p>
            <div className="space-y-1 font-mono text-xs tabular-nums">
              <div className="flex justify-between text-[var(--ink)]">
                <span>Tarik Tuas (Referensi Filosofis): {pullPct}%</span>
                <span>Biarkan: {straightPct}%</span>
              </div>
              <div className="flex h-3.5 overflow-hidden rounded-full border border-[var(--border)]">
                <div className="bg-[var(--accent)]" style={{ width: `${pullPct}%` }} />
                <div className="bg-[#DC2626]" style={{ width: `${straightPct}%` }} />
              </div>
            </div>
            <button
              type="button"
              onClick={nextLevel}
              className={`${BTN_BASE} rounded-xl bg-[var(--accent)] px-5 py-2.5 font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] ${HOVER}-translate-y-0.5 ${HOVER}bg-[var(--accent-hover)] ${HOVER}shadow-[var(--shadow-md)]`}
            >
              {progress.index + 1 >= total ? 'Lihat Profil Moral' : 'Lanjut Dilema Berikutnya'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
