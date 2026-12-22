import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, VolumeOffIcon, VolumeOnIcon } from '../../app/components/Icons';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { ChaosOverlay } from './ChaosOverlay';
import { UPGRADES } from './data';
import { EMPTY_SAVE, calcPower, formatScore, validateSave } from './logic';
import type { ClickerSave } from './logic';

const SLUG = 'stimulation-clicker';

export default function StimulationClicker() {
  const { reducedMotion, soundMuted, toggleSound } = useAppContext();
  const sound = useSound();
  const [saved, setSaved, resetSaved] = useStorageState<ClickerSave>('stim_save', EMPTY_SAVE, validateSave);

  const [score, setScore] = useState<number>(saved.score);
  const [owned, setOwned] = useState<string[]>(saved.owned);
  const [burstTick, setBurstTick] = useState<number>(0);
  const [clickCount, setClickCount] = useState<number>(0);
  const [floatText, setFloatText] = useState<{ id: number; text: string } | null>(null);
  const scoreRef = useRef<number>(saved.score);
  const ownedRef = useRef<string[]>(saved.owned);
  const floatIdRef = useRef<number>(0);

  const ownedSet = useMemo(() => new Set(owned), [owned]);
  const grassActive = ownedSet.has('grass');
  const { cpc, cps } = useMemo(() => calcPower(owned), [owned]);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    ownedRef.current = owned;
  }, [owned]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSaved({ score: Math.floor(scoreRef.current), owned: ownedRef.current });
    }, 5000);
    return () => window.clearInterval(id);
  }, [setSaved]);

  useEffect(() => {
    if (cps <= 0 || grassActive) return;
    const id = window.setInterval(() => {
      setScore((prev) => prev + cps / 4);
    }, 250);
    return () => window.clearInterval(id);
  }, [cps, grassActive]);

  useEffect(() => {
    if (!ownedSet.has('beat') || grassActive || soundMuted) return;
    let step = 0;
    const id = window.setInterval(() => {
      sound.tone({ frequency: step % 2 === 0 ? 110 : 165, durationSec: 0.08, volume: 0.025, type: 'triangle' });
      step += 1;
    }, 545);
    return () => window.clearInterval(id);
  }, [grassActive, ownedSet, sound, soundMuted]);

  const handleMainClick = useCallback(() => {
    if (grassActive) return;
    const next = scoreRef.current + cpc;
    setScore(next);
    setClickCount((c) => c + 1);
    setBurstTick((b) => b + 1);
    if (ownedSet.has('float')) {
      floatIdRef.current += 1;
      setFloatText({ id: floatIdRef.current, text: `+${cpc}` });
    }
    if (ownedSet.has('sfx')) {
      sound.combo((clickCount % 8) + 1, 360);
    }
  }, [clickCount, cpc, grassActive, ownedSet, sound]);

  const buyUpgrade = useCallback((id: string, cost: number) => {
    if (ownedSet.has(id) || scoreRef.current < cost) return;
    const nextOwned = [...ownedRef.current, id];
    const nextScore = Math.max(0, scoreRef.current - cost);
    setScore(nextScore);
    setOwned(nextOwned);
    setSaved({ score: Math.floor(nextScore), owned: nextOwned });
    updateBestScore(SLUG, nextOwned.length);
    if (id === 'grass') {
      sound.tone({ frequency: 392, durationSec: 0.35, volume: 0.03, type: 'sine' });
    } else {
      sound.success();
    }
  }, [ownedSet, setSaved, sound]);

  const restartAll = useCallback(() => {
    resetSaved();
    setScore(0);
    setOwned([]);
    setBurstTick(0);
    setFloatText(null);
    sound.click();
  }, [resetSaved, sound]);

  const nextUpgrades = UPGRADES.filter((u) => !ownedSet.has(u.id)).slice(0, 4);

  if (grassActive) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 p-6 text-center">
        <section className="space-y-4 border-2 border-[#166534] bg-[#F0FDF4] p-8 shadow-[4px_4px_0px_#14532D]">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#15803D]">
            Upgrade #26 Aktif
          </p>
          <h2 className="font-display text-4xl font-extrabold text-[#14532D]">Hening.</h2>
          <p className="mx-auto max-w-md text-base leading-relaxed text-[#166534]">
            Seluruh konfeti, ticker, suara, dan lencana merah telah dimatikan. Kadang layar terbaik adalah layar yang memberi ruang untuk bernapas.
          </p>
          <div className="pt-3">
            <button
              type="button"
              onClick={restartAll}
              className="inline-flex items-center gap-2 border-2 border-[#14532D] bg-white px-5 py-2.5 font-bold text-[#14532D] shadow-[3px_3px_0px_#14532D]"
            >
              <ResetIcon className="h-4 w-4" /> Mulai Ulang dari Awal
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono text-xs font-bold text-[var(--muted)]">
          Upgrade aktif: <span className="text-[var(--ink)]">{owned.length} / {UPGRADES.length}</span>
          {cps > 0 ? `  •  +${cps}/dtk` : ''}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={toggleSound}
            className="flex items-center gap-1.5 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--ink)]"
          >
            {soundMuted ? <VolumeOffIcon className="h-4 w-4" /> : <VolumeOnIcon className="h-4 w-4" />}
            {soundMuted ? 'Audio Mati' : 'Mute Audio'}
          </button>
          <button
            type="button"
            onClick={restartAll}
            className="flex items-center gap-1 border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--ink)]"
          >
            <ResetIcon className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      <div
        className={`relative flex min-h-[340px] flex-col items-center justify-center gap-5 overflow-hidden border-2 bg-[var(--surface)] p-6 pb-12 shadow-[4px_4px_0px_var(--shadow)] ${
          ownedSet.has('rainbow') ? 'border-[#EC4899] ring-4 ring-[#38BDF8]' : 'border-[var(--border)]'
        }`}
      >
        <ChaosOverlay
          ownedSet={ownedSet}
          reducedMotion={reducedMotion}
          burstTick={burstTick}
          grassActive={grassActive}
        />

        {ownedSet.has('viewers') && (
          <div className="relative z-10 flex items-center gap-2 border-2 border-[#0F172A] bg-[#DC2626] px-3 py-1 font-mono text-xs font-bold text-white">
            <span>LIVE</span>
            <span>{(4200 + Math.floor(score * 3)).toLocaleString('id-ID')} penonton</span>
          </div>
        )}

        <div className="relative z-10 text-center">
          <div className={`font-mono font-extrabold tabular-nums text-[var(--ink)] ${ownedSet.has('counter') ? 'text-5xl sm:text-6xl' : 'text-3xl'}`}>
            {formatScore(score)}
          </div>
          {ownedSet.has('progress') && (
            <div className="mx-auto mt-2 h-3 w-52 overflow-hidden border-2 border-[#0F172A] bg-white">
              <div className="h-full w-[99%] bg-[#2563EB]" />
            </div>
          )}
        </div>

        <motion.button
          type="button"
          onClick={handleMainClick}
          whileTap={reducedMotion ? undefined : { scaleX: 1.08, scaleY: 0.92 }}
          animate={ownedSet.has('shake') && clickCount > 0 && !reducedMotion ? { x: [0, -5, 5, 0] } : { x: 0 }}
          transition={{ duration: 0.14 }}
          className="relative z-10 border-2 border-[#0F172A] bg-[#DC2626] px-10 py-5 font-display text-2xl font-extrabold text-white shadow-[5px_5px_0px_#0F172A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#0F172A]"
        >
          Click Me
          {ownedSet.has('notif') && (
            <span className="absolute -right-3 -top-3 border-2 border-[#0F172A] bg-[#2563EB] px-2 py-0.5 font-mono text-xs font-bold text-white">
              99+
            </span>
          )}
          {ownedSet.has('streak') && (
            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap border-2 border-[#0F172A] bg-[#FBBF24] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0F172A]">
              STREAK 365!
            </span>
          )}
        </motion.button>

        {floatText && ownedSet.has('float') && (
          <motion.span
            key={floatText.id}
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 0, y: -32 }}
            transition={{ duration: reducedMotion ? 0 : 0.45 }}
            className="pointer-events-none relative z-10 font-mono text-lg font-extrabold text-[var(--accent)]"
          >
            {floatText.text}
          </motion.span>
        )}

        {ownedSet.has('popup') && (
          <div className="pointer-events-none absolute left-3 top-3 z-10 border-2 border-[#0F172A] bg-[#FEF08A] px-2.5 py-1 font-mono text-[10px] font-bold text-[#0F172A]">
            {ownedSet.has('banner') ? 'PUNCAK DOPAMIN!' : 'HARUS KLIK!'}
          </div>
        )}
      </div>

      <section className="space-y-2">
        <h3 className="font-display text-lg font-bold text-[var(--ink)]">Upgrade Berikutnya</h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {nextUpgrades.map((u) => {
            const affordable = score >= u.cost;
            return (
              <button
                key={u.id}
                type="button"
                disabled={!affordable}
                onClick={() => buyUpgrade(u.id, u.cost)}
                className={`flex items-center justify-between gap-3 border-2 border-[var(--border)] p-3 text-left shadow-[3px_3px_0px_var(--shadow)] ${
                  u.id === 'grass'
                    ? 'bg-[#DCFCE7] text-[#14532D]'
                    : affordable
                      ? 'bg-[var(--surface)] text-[var(--ink)] hover:-translate-y-0.5'
                      : 'bg-[var(--bg)] text-[var(--muted)] opacity-65'
                }`}
              >
                <div>
                  <div className="font-mono text-[11px] font-bold text-[var(--accent)]">#{u.order}</div>
                  <div className="font-display text-sm font-bold">{u.name}</div>
                  <div className="text-xs opacity-85">{u.desc}</div>
                </div>
                <div className="shrink-0 border-2 border-[#0F172A] bg-[#FBBF24] px-2.5 py-1 font-mono text-xs font-extrabold text-[#0F172A]">
                  {formatScore(u.cost)}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
