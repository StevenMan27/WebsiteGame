import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { TrophyIcon } from '../../app/components/Icons';
import { useAppContext } from '../../app/components/AppContext';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
import { CircleCanvas } from './CircleCanvas';
import type { CircleEvaluation } from './engine';

const SLUG = 'draw-a-perfect-circle';

export default function DrawAPerfectCircle() {
  const sound = useSound();
  const { reducedMotion } = useAppContext();
  const [liveScore, setLiveScore] = useState<number>(0);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [hasDrawn, setHasDrawn] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore(SLUG)?.value ?? 0);

  const handleLive = useCallback((score: number, drawing: boolean) => {
    setLiveScore(score);
    setIsDrawing(drawing);
    setErrorMsg('');
    setIsNewBest(false);
    setHasDrawn(true);
  }, []);

  const handleResult = useCallback((evaluation: CircleEvaluation) => {
    setIsDrawing(false);
    setHasDrawn(true);
    if (!evaluation.valid) {
      setErrorMsg(evaluation.reason);
      setLiveScore(0);
      sound.error();
      return;
    }
    setErrorMsg('');
    setLiveScore(evaluation.score);
    const better = updateBestScore(SLUG, evaluation.score);
    if (better) {
      setBestScore(evaluation.score);
      setIsNewBest(true);
      sound.milestone();
    } else {
      sound.success();
    }
  }, [sound]);

  const scoreColor =
    errorMsg
      ? 'text-[#F87171]'
      : liveScore >= 90
        ? 'text-[#4ADE80]'
        : liveScore >= 75
          ? 'text-[#FACC15]'
          : 'text-[#F87171]';

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#070B14] text-white">
      <CircleCanvas onLiveScore={handleLive} onResult={handleResult} bestScore={bestScore} />

      <div className="pointer-events-none absolute inset-x-0 top-5 flex flex-col items-center gap-2 px-4 text-center" role="status" aria-live="polite">
        <div className="inline-flex items-center gap-2 border border-white/20 bg-[#0F172A]/80 px-3 py-1 font-mono text-xs tabular-nums text-[#CBD5E1]">
          <TrophyIcon className="h-3.5 w-3.5 text-[#FACC15]" />
          <span>Terbaik: {bestScore > 0 ? `${bestScore.toFixed(1)}%` : '--'}</span>
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
      >
        {!hasDrawn ? (
          <div className="mt-28 space-y-1">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white/95 sm:text-3xl">
              Draw a Perfect Circle
            </h1>
            <p className="text-sm text-[#94A3B8]">
              Tarik satu lingkaran mengelilingi titik kuning di tengah, atau fokus ke kanvas lalu tekan Enter.
            </p>
          </div>
        ) : (
          <div className="mt-28 flex flex-col items-center gap-1.5">
            {errorMsg ? (
              <p className="border border-[#F87171]/60 bg-[#450A0A]/80 px-3 py-1.5 font-mono text-xs font-bold text-[#FECACA] sm:text-sm">
                {errorMsg}
              </p>
            ) : (
              <>
                <div className={`font-mono text-5xl font-extrabold tabular-nums drop-shadow sm:text-6xl ${scoreColor}`}>
                  {liveScore.toFixed(1)}%
                </div>
                {!isDrawing && isNewBest && (
                  <motion.span
                    initial={reducedMotion ? false : { scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={resolveTransition(SPRING_SNAPPY, reducedMotion)}
                    className="border border-[#0F172A] bg-[#FACC15] px-3 py-0.5 font-mono text-xs font-extrabold text-[#0F172A]"
                  >
                    NEW BEST!
                  </motion.span>
                )}
              </>
            )}
            {!isDrawing && (
              <p className="text-xs text-[#94A3B8]">Tarik lingkaran baru kapan saja untuk mengulang.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
