import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { CheckIcon, ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { HeatmapRadar, RadarScreen, SymbolGlyph } from './RadarDisplay';
import {
  DIRECTIONS,
  FLASH_DURATION_MS,
  SYMBOLS,
  TOTAL_ROUNDS,
  type RadarPhase,
  type RoundRecord,
  type RoundStimulus,
  type SymbolKind,
  computeSummaryStats,
  generateStimulus,
} from './logic';

export { HeatmapRadar, RadarScreen, SymbolGlyph } from './RadarDisplay';

const SLUG = 'peripheral-vision-radar';
const HOVER = '[@media(hover:hover)_and_(pointer:fine)]:hover:';

export default function PeripheralVisionRadar() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const spring = resolveTransition(SPRING_SNAPPY, reducedMotion);

  const [phase, setPhase] = useState<RadarPhase>('idle');
  const [round, setRound] = useState<number>(0);
  const [stimulus, setStimulus] = useState<RoundStimulus | null>(null);
  const [pickedDir, setPickedDir] = useState<number | null>(null);
  const [pickedSym, setPickedSym] = useState<SymbolKind | null>(null);
  const [records, setRecords] = useState<RoundRecord[]>([]);
  const [bestPct, setBestPct] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);
  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);
  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const startRound = useCallback(
    (nextRound: number, prevDir: number | null) => {
      clearTimers();
      const nextStim = generateStimulus(prevDir);
      setRound(nextRound);
      setStimulus(nextStim);
      setPickedDir(null);
      setPickedSym(null);
      setPhase('focusing');

      schedule(() => {
        setPhase('flash');
        sound.tone({ frequency: 660, durationSec: 0.06, volume: 0.05, type: 'sine' });
      }, nextStim.delayMs);

      schedule(() => {
        setPhase('answer');
      }, nextStim.delayMs + FLASH_DURATION_MS);
    },
    [clearTimers, schedule, sound],
  );

  const startGame = useCallback(() => {
    sound.click();
    setRecords([]);
    setIsNewBest(false);
    startRound(1, null);
  }, [sound, startRound]);

  const submitAnswer = useCallback(
    (dirId: number, sym: SymbolKind) => {
      if (phase !== 'answer' || !stimulus) return;
      const dirCorrect = dirId === stimulus.dirId;
      const symCorrect = sym === stimulus.symbol;
      if (dirCorrect && symCorrect) sound.success();
      else if (dirCorrect || symCorrect) sound.click();
      else sound.error();

      const updatedRecords = [...records, { dirId: stimulus.dirId, symbol: stimulus.symbol, dirCorrect, symCorrect }];
      setRecords(updatedRecords);
      setPhase('feedback');

      schedule(() => {
        if (updatedRecords.length >= TOTAL_ROUNDS) {
          const stats = computeSummaryStats(updatedRecords);
          const saved = updateBestScore(SLUG, stats.combinedPct, { mode: 'higher', label: `${stats.combinedPct}%` });
          setBestPct(readBestScore(SLUG)?.value ?? stats.combinedPct);
          setIsNewBest(saved && stats.combinedPct > 0);
          setPhase('summary');
        } else {
          startRound(updatedRecords.length + 1, stimulus.dirId);
        }
      }, 650);
    },
    [phase, records, schedule, sound, startRound, stimulus],
  );

  const handleDirSelect = useCallback(
    (dirId: number) => {
      if (phase !== 'answer') return;
      setPickedDir(dirId);
      if (pickedSym !== null) submitAnswer(dirId, pickedSym);
    },
    [phase, pickedSym, submitAnswer],
  );

  const handleSymSelect = useCallback(
    (sym: SymbolKind) => {
      if (phase !== 'answer') return;
      setPickedSym(sym);
      if (pickedDir !== null) submitAnswer(pickedDir, sym);
    },
    [phase, pickedDir, submitAnswer],
  );

  const summary = useMemo(() => computeSummaryStats(records), [records]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Ronde</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink)]">{round}/{TOTAL_ROUNDS}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Akurasi Live</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--accent)]">
              {records.length > 0 ? `${summary.combinedPct}%` : '-'}
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Terbaik</span>
            <span className="font-mono text-xl font-bold tabular-nums text-[var(--ink)]">{bestPct > 0 ? `${bestPct}%` : '-'}</span>
          </div>
        </div>
        <button type="button" onClick={startGame}
          className={`inline-flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-1.5 text-sm font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-200 ease-[var(--ease-out-expo)] ${HOVER}-translate-y-0.5 ${HOVER}bg-[var(--accent-hover)] ${HOVER}shadow-[var(--shadow-md)]`}>
          <ResetIcon className="h-4 w-4" />
          {phase === 'idle' ? 'Mulai Tes' : 'Ulangi'}
        </button>
      </div>

      {phase === 'idle' && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[var(--shadow-md)] sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Radar Penglihatan Periferal</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--muted)]">
            Tatap tanda <strong>+</strong> di tengah radar. Selama 15 ronde, sebuah simbol akan berkedip
            selama <strong className="font-mono">220ms</strong> di salah satu dari 8 arah tepi.
          </p>
          <button type="button" onClick={startGame}
            className={`mt-5 inline-flex min-h-[48px] min-w-[44px] touch-manipulation cursor-pointer items-center justify-center rounded-xl bg-[var(--accent)] px-7 py-3 font-display text-base font-bold text-[var(--accent-ink)] shadow-[var(--shadow-md)] transition-[transform,background-color,box-shadow] duration-200 ease-[var(--ease-out-expo)] ${HOVER}-translate-y-0.5 ${HOVER}bg-[var(--accent-hover)] ${HOVER}shadow-[var(--shadow-lg)]`}>
            Mulai 15 Ronde
          </button>
        </div>
      )}

      {phase !== 'idle' && phase !== 'summary' && (
        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <div className="flex flex-col items-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)]">
            <p role="status" aria-live="polite" aria-atomic="true" className="mb-2 text-xs font-semibold text-[var(--muted)]">
              {phase === 'focusing' && 'Tatap tanda + di tengah...'}
              {phase === 'flash' && 'Tangkap kilatan di tepi!'}
              {phase === 'answer' && 'Pilih Arah & Simbol yang tadi muncul.'}
              {phase === 'feedback' && (pickedDir === stimulus?.dirId && pickedSym === stimulus?.symbol ? 'Tepat keduanya!' : 'Meleset - perhatikan titik asli.')}
            </p>
            <RadarScreen phase={phase} stimulus={stimulus} reducedMotion={reducedMotion} />
          </div>

          <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)]">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">1. Pilih Arah</h3>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {DIRECTIONS.map((d) => (
                  <button key={d.id} type="button" disabled={phase !== 'answer'} onClick={() => handleDirSelect(d.id)}
                    aria-label={d.label} aria-pressed={pickedDir === d.id}
                    className={`flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center justify-center gap-1 rounded-xl border font-mono text-xs font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] disabled:cursor-not-allowed disabled:opacity-50 ${
                      pickedDir === d.id
                        ? 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)]'
                        : `border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] ${HOVER}bg-[var(--surface)]`
                    }`}>
                    {pickedDir === d.id && <CheckIcon className="h-3.5 w-3.5 shrink-0" />}
                    {d.code}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">2. Pilih Simbol</h3>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {SYMBOLS.map((s) => (
                  <button key={s.kind} type="button" disabled={phase !== 'answer'} onClick={() => handleSymSelect(s.kind)}
                    aria-pressed={pickedSym === s.kind}
                    className={`flex min-h-[46px] min-w-[44px] touch-manipulation cursor-pointer items-center gap-2 rounded-xl border px-2.5 text-xs font-bold transition-colors duration-150 ease-[var(--ease-out-expo)] disabled:cursor-not-allowed disabled:opacity-50 ${
                      pickedSym === s.kind
                        ? 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)] shadow-[var(--shadow-sm)]'
                        : `border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] ${HOVER}bg-[var(--surface)]`
                    }`}>
                    <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" aria-hidden="true">
                      <SymbolGlyph kind={s.kind} x={14} y={14} r={9} color={s.color} />
                    </svg>
                    <span>{s.label}</span>
                    {pickedSym === s.kind && <CheckIcon className="ml-auto h-3.5 w-3.5 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {phase === 'summary' && (
        <motion.div initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring}
          role="status" aria-live="polite" aria-atomic="true"
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]">
          <div className="grid items-center gap-6 md:grid-cols-2">
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--ink)]">
                <TrophyIcon className="h-5 w-5 text-[var(--accent)]" />
                {isNewBest ? 'Rekor Akurasi Baru!' : 'Hasil Radar Periferal'}
              </div>
              <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-[var(--accent)]">{summary.combinedPct}%</p>
              <p className="mt-1 text-xs text-[var(--muted)]">Akurasi gabungan (arah + simbol tepat bersamaan)</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                  <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Akurasi Arah</span>
                  <span className="font-mono text-xl font-bold tabular-nums">{summary.dirPct}%</span>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                  <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Akurasi Simbol</span>
                  <span className="font-mono text-xl font-bold tabular-nums">{summary.symPct}%</span>
                </div>
              </div>
              <button type="button" onClick={startGame}
                className={`mt-5 inline-flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-2.5 text-sm font-bold text-[var(--accent-ink)] shadow-[var(--shadow-md)] transition-[transform,background-color,box-shadow] duration-200 ease-[var(--ease-out-expo)] ${HOVER}-translate-y-0.5 ${HOVER}bg-[var(--accent-hover)] ${HOVER}shadow-[var(--shadow-lg)]`}>
                <ResetIcon className="h-4 w-4" />
                Tes Ulang
              </button>
            </div>
            <div className="flex flex-col items-center">
              <span className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Heatmap 8 Arah</span>
              <HeatmapRadar perDir={summary.perDir} />
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
