import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { GameShell } from '../../app/components/GameShell';
import { renderAndExportPng } from '../../engine/exportCanvasPng';
import { SPRING_BOUNCY, TRANSITION_FAST, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { updateBestScore } from '../../engine/useStorage';
import { meta } from './meta';
import {
  STAGE_TITLES,
  TOTAL_STAGES,
  computeHumanGrade,
  drawHumanCertificate,
  formatElapsed,
} from './logic';
import {
  Stage01TrafficLight,
  Stage02Bicycle,
  Stage03DistortedText,
  Stage04SliderPuzzle,
  Stage05RunawayButton,
} from './stages/Stages01To05';
import {
  Stage06RotateAnimal,
  Stage07TicTacToe,
  Stage08MovingHold,
  Stage09OddHue,
  Stage10CountTriangles,
} from './stages/Stages06To10';
import {
  Stage11WigglySlider,
  Stage12PendulumStop,
  Stage13ReverseWord,
  Stage14OddFace,
  Stage15BlindHold,
} from './stages/Stages11To15';

type Phase = 'intro' | 'checking' | 'playing' | 'done';

export default function ImNotARobot() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [phase, setPhase] = useState<Phase>('intro');
  const [stageIdx, setStageIdx] = useState(0);
  const [errors, setErrors] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const startedAtRef = useRef<number>(0);
  const checkTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAtRef.current);
    }, 100);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    return () => {
      if (checkTimerRef.current !== null) window.clearTimeout(checkTimerRef.current);
    };
  }, []);

  const handleStartCheck = useCallback(() => {
    if (phase !== 'intro') return;
    sound.click();
    setPhase('checking');
    if (checkTimerRef.current !== null) window.clearTimeout(checkTimerRef.current);
    checkTimerRef.current = window.setTimeout(() => {
      startedAtRef.current = Date.now();
      setElapsedMs(0);
      setStageIdx(0);
      setErrors(0);
      setErrorMsg(null);
      setIsNewBest(false);
      setExportStatus(null);
      setPhase('playing');
    }, 650);
  }, [phase, sound]);

  const handleReset = useCallback(() => {
    if (checkTimerRef.current !== null) window.clearTimeout(checkTimerRef.current);
    setPhase('intro');
    setStageIdx(0);
    setErrors(0);
    setElapsedMs(0);
    setErrorMsg(null);
    setIsNewBest(false);
    setExportStatus(null);
    sound.click();
  }, [sound]);

  const handlePass = useCallback(() => {
    setErrorMsg(null);
    if (stageIdx + 1 >= TOTAL_STAGES) {
      const finalMs = Date.now() - startedAtRef.current;
      setElapsedMs(finalMs);
      setPhase('done');
      sound.milestone();
      const freshBest = updateBestScore(meta.slug, finalMs, {
        mode: 'lower',
        label: formatElapsed(finalMs),
      });
      setIsNewBest(freshBest);
      return;
    }
    sound.success();
    setStageIdx((prev) => prev + 1);
  }, [sound, stageIdx]);

  const handleFail = useCallback(
    (msg?: string) => {
      sound.error();
      setErrors((prev) => prev + 1);
      setErrorMsg(msg ?? 'Verifikasi gagal. Coba lagi.');
      setShakeKey((k) => k + 1);
    },
    [sound],
  );

  const handleExport = useCallback(async () => {
    sound.click();
    const ok = await renderAndExportPng(900, 520, 'sertifikat-manusia-58', (ctx, w, h) => {
      drawHumanCertificate(ctx, w, h, elapsedMs, errors);
    });
    setExportStatus(ok ? 'Sertifikat PNG berhasil diunduh.' : 'Gagal mengekspor sertifikat.');
  }, [elapsedMs, errors, sound]);

  const stageProps = { onPass: handlePass, onFail: handleFail, reducedMotion };

  const renderStage = () => {
    switch (stageIdx) {
      case 0: return <Stage01TrafficLight {...stageProps} />;
      case 1: return <Stage02Bicycle {...stageProps} />;
      case 2: return <Stage03DistortedText {...stageProps} />;
      case 3: return <Stage04SliderPuzzle {...stageProps} />;
      case 4: return <Stage05RunawayButton {...stageProps} />;
      case 5: return <Stage06RotateAnimal {...stageProps} />;
      case 6: return <Stage07TicTacToe {...stageProps} />;
      case 7: return <Stage08MovingHold {...stageProps} />;
      case 8: return <Stage09OddHue {...stageProps} />;
      case 9: return <Stage10CountTriangles {...stageProps} />;
      case 10: return <Stage11WigglySlider {...stageProps} />;
      case 11: return <Stage12PendulumStop {...stageProps} />;
      case 12: return <Stage13ReverseWord {...stageProps} />;
      case 13: return <Stage14OddFace {...stageProps} />;
      default: return <Stage15BlindHold {...stageProps} />;
    }
  };

  const gradeInfo = computeHumanGrade(elapsedMs, errors);
  const hud = (
    <>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] font-bold">
        {phase === 'done' ? '15/15' : `${stageIdx + (phase === 'playing' ? 1 : 0)}/${TOTAL_STAGES}`}
      </span>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] font-bold">
        {formatElapsed(elapsedMs)}
      </span>
      <span className="hidden sm:inline px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--status-danger)] font-bold">
        Err {errors}
      </span>
    </>
  );

  return (
    <GameShell meta={meta} hud={hud} onReset={handleReset}>
      <div className="max-w-[540px] mx-auto py-4">
        {(phase === 'intro' || phase === 'checking') && (
          <div className="tactile-card p-6 flex flex-col gap-5 items-center text-center">
            <div>
              <h2 className="text-xl font-bold">Verifikasi Keamanan Manusia</h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Selesaikan 15 pemeriksaan berurutan untuk membuktikan kamu bukan bot otomatis.
              </p>
            </div>
            <button
              type="button"
              disabled={phase === 'checking'}
              onClick={handleStartCheck}
              className="tactile-btn w-full max-w-[320px] min-h-[76px] px-4 bg-[var(--bg-subtle)] flex items-center justify-between gap-4 touch-manipulation"
            >
              <span className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] flex items-center justify-center">
                  {phase === 'checking' && (
                    <span className="w-4 h-4 rounded-full border border-[var(--accent)] border-t-transparent animate-spin" />
                  )}
                </span>
                <span className="text-base font-bold">
                  {phase === 'checking' ? 'Memeriksa...' : 'Saya bukan robot'}
                </span>
              </span>
              <span className="text-[11px] font-mono font-bold text-[var(--text-secondary)]">
                reCHECK
              </span>
            </button>
          </div>
        )}

        {phase === 'playing' && (
          <div className="tactile-card overflow-hidden">
            <div className="bg-[var(--accent)] text-[var(--accent-ink)] px-5 py-3.5 border-b border-[var(--border-strong)]">
              <div className="flex items-center justify-between text-xs font-mono font-bold opacity-90">
                <span>TAHAP {stageIdx + 1} / {TOTAL_STAGES}</span>
                <span>ERROR: {errors}</span>
              </div>
              <h2 className="text-lg font-bold mt-0.5">{STAGE_TITLES[stageIdx]}</h2>
            </div>

            <div className="h-2 w-full bg-[var(--bg-subtle)] border-b border-[var(--border-strong)] overflow-hidden">
              <div
                className="h-full bg-[#16A34A] origin-left transition-transform duration-300"
                style={{ transform: `scaleX(${stageIdx / TOTAL_STAGES})` }}
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${stageIdx}-${shakeKey}`}
                initial={reducedMotion ? { opacity: 0 } : shakeKey > 0 ? { x: 0 } : { opacity: 0, y: 8 }}
                animate={reducedMotion ? { opacity: 1 } : shakeKey > 0 ? { x: [0, -7, 7, -5, 5, 0] } : { opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={resolveTransition(TRANSITION_FAST, reducedMotion)}
                className="p-5 flex flex-col gap-4"
              >
                {renderStage()}
                {errorMsg && (
                  <p role="alert" className="rounded-[8px] border border-[var(--border-strong)] bg-[#FEE2E2] text-[#7F1D1D] px-3 py-2 text-xs font-bold text-center">
                    {errorMsg}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {phase === 'done' && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={resolveTransition(SPRING_BOUNCY, reducedMotion)}
            className="tactile-card p-6 flex flex-col gap-4 items-center text-center"
          >
            {isNewBest && (
              <span className="px-3 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEF08A] text-[#713F12] text-xs font-bold uppercase tracking-wider">
                NEW BEST!
              </span>
            )}
            <div className="w-20 h-20 rounded-[14px] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] font-display text-5xl font-bold flex items-center justify-center">
              {gradeInfo.grade}
            </div>
            <div>
              <h2 className="text-2xl font-bold">Sertifikat Resmi Manusia</h2>
              <p className="text-sm font-semibold text-[var(--text-secondary)] mt-0.5">{gradeInfo.label}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full max-w-[340px] font-mono text-sm">
              <div className="p-3 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
                <div className="text-[11px] font-bold text-[var(--text-secondary)]">WAKTU</div>
                <div className="text-lg font-bold tabular-nums">{formatElapsed(elapsedMs)}</div>
              </div>
              <div className="p-3 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
                <div className="text-[11px] font-bold text-[var(--text-secondary)]">ERROR</div>
                <div className="text-lg font-bold tabular-nums">{errors}</div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button type="button" onClick={handleExport} className="tactile-btn min-h-[44px] px-5 bg-[var(--accent)] text-[var(--accent-ink)] font-bold text-sm touch-manipulation">
                Export Sertifikat PNG
              </button>
              <button type="button" onClick={handleReset} className="tactile-btn-flat min-h-[44px] px-5 bg-[var(--bg-subtle)] font-bold text-sm touch-manipulation">
                Ulangi Tes
              </button>
            </div>
            {exportStatus && (
              <p role="status" aria-live="polite" className="text-xs font-semibold text-[var(--status-success)]">
                {exportStatus}
              </p>
            )}
          </motion.div>
        )}
      </div>
    </GameShell>
  );
}
