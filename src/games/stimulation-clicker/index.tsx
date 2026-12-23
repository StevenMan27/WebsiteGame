import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, VolumeOffIcon, VolumeOnIcon } from '../../app/components/Icons';
import { SPRING_TACTILE_PAD, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { ChaosOverlay } from './ChaosOverlay';
import { UPGRADES } from './data';
import { EMPTY_SAVE, calcPower, formatScore, validateSave } from './logic';
import type { ClickerSave } from './logic';

const SLUG = 'stimulation-clicker';
const BTN_SHADOW = 'inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -4px 0 rgba(127,29,29,0.42), 0 10px 24px rgba(220,38,38,0.28)';

export default function StimulationClicker() {
  const { reducedMotion, soundMuted, toggleSound } = useAppContext();
  const sound = useSound();
  const padSpring = resolveTransition(SPRING_TACTILE_PAD, reducedMotion);
  const [saved, setSaved, resetSaved] = useStorageState<ClickerSave>('stim_save', EMPTY_SAVE, validateSave);

  const [score, setScore] = useState<number>(Number.isFinite(saved.score) ? saved.score : 0);
  const [owned, setOwned] = useState<string[]>(saved.owned);
  const [burstTick, setBurstTick] = useState<number>(0);
  const [clickCount, setClickCount] = useState<number>(0);
  const [floatText, setFloatText] = useState<{ id: number; text: string } | null>(null);
  const [tabHidden, setTabHidden] = useState<boolean>(() => (typeof document !== 'undefined' ? document.hidden : false));
  const scoreRef = useRef<number>(Number.isFinite(saved.score) ? saved.score : 0);
  const ownedRef = useRef<string[]>(saved.owned);
  const floatIdRef = useRef<number>(0);

  const ownedSet = useMemo(() => new Set(owned), [owned]);
  const grassActive = ownedSet.has('grass');
  const { cpc, cps } = useMemo(() => calcPower(owned), [owned]);

  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { ownedRef.current = owned; }, [owned]);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (Number.isFinite(scoreRef.current)) {
        setSaved({ score: Math.floor(scoreRef.current), owned: ownedRef.current });
      }
    }, 5000);
    return () => window.clearInterval(id);
  }, [setSaved]);

  useEffect(() => {
    if (cps <= 0 || grassActive || tabHidden) return;
    const id = window.setInterval(() => {
      setScore((prev) => (Number.isFinite(prev + cps / 4) ? prev + cps / 4 : prev));
    }, 250);
    return () => window.clearInterval(id);
  }, [cps, grassActive, tabHidden]);

  useEffect(() => {
    if (!ownedSet.has('beat') || grassActive || soundMuted || tabHidden) return;
    let step = 0;
    const id = window.setInterval(() => {
      sound.tone({ frequency: step % 2 === 0 ? 110 : 165, durationSec: 0.08, volume: 0.025, type: 'triangle' });
      step += 1;
    }, 545);
    return () => window.clearInterval(id);
  }, [grassActive, ownedSet, sound, soundMuted, tabHidden]);

  const handleMainClick = useCallback(() => {
    if (grassActive) return;
    const next = scoreRef.current + cpc;
    if (!Number.isFinite(next)) return;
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
        <section className="space-y-4 rounded-2xl border border-[#166534]/30 bg-[#F0FDF4] p-8 shadow-[var(--shadow-md)]">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#15803D]">
            Upgrade #26 Aktif
          </p>
          <h2 className="font-display text-4xl font-bold text-[#14532D]">Hening.</h2>
          <p className="mx-auto max-w-md text-base leading-relaxed text-[#166534]">
            Seluruh konfeti, ticker, suara, dan lencana merah telah dimatikan. Kadang layar terbaik adalah layar yang memberi ruang untuk bernapas.
          </p>
          <div className="pt-3">
            <button
              type="button"
              onClick={restartAll}
              className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-2 rounded-xl border border-[#14532D]/30 bg-white px-5 py-2.5 text-sm font-semibold text-[#14532D] shadow-[var(--shadow-sm)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#DCFCE7]"
            >
              <ResetIcon className="h-4 w-4" aria-hidden="true" /> Mulai Ulang dari Awal
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4">
      <p className="sr-only" role="status" aria-live="polite">
        Skor {formatScore(score)}. Upgrade aktif {owned.length} dari {UPGRADES.length}.
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 shadow-[var(--shadow-sm)]">
        <div className="font-mono text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
          Upgrade aktif: <span className="font-bold text-[var(--text-primary)]">{owned.length} / {UPGRADES.length}</span>
          {cps > 0 ? ` · +${cps}/dtk` : ''}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundMuted}
            className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]"
          >
            {soundMuted ? <VolumeOffIcon className="h-4 w-4" aria-hidden="true" /> : <VolumeOnIcon className="h-4 w-4" aria-hidden="true" />}
            {soundMuted ? 'Audio Mati' : 'Mute Audio'}
          </button>
          <button
            type="button"
            onClick={restartAll}
            className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)]"
          >
            <ResetIcon className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </button>
        </div>
      </div>

      <div
        className={`relative flex min-h-[340px] flex-col items-center justify-center gap-5 overflow-hidden rounded-2xl border bg-[var(--bg-surface)] p-6 pb-12 shadow-[var(--shadow-md)] ${
          ownedSet.has('rainbow') ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/30' : 'border-[var(--border-strong)]'
        }`}
      >
        <ChaosOverlay ownedSet={ownedSet} reducedMotion={reducedMotion} burstTick={burstTick} grassActive={grassActive} />

        {ownedSet.has('viewers') && (
          <div className="relative z-10 flex items-center gap-2 rounded-full bg-[#B91C1C] px-3 py-1 font-mono text-xs font-semibold tabular-nums text-white shadow-[var(--shadow-sm)]">
            <span>LIVE</span>
            <span>{(4200 + Math.floor(score * 3)).toLocaleString('id-ID')} simulasi penonton</span>
          </div>
        )}

        <div className="relative z-10 text-center">
          <div className={`font-mono font-bold tabular-nums text-[var(--text-primary)] ${ownedSet.has('counter') ? 'text-5xl sm:text-6xl' : 'text-3xl'}`}>
            {formatScore(score)}
          </div>
          {ownedSet.has('progress') && (
            <div className="mx-auto mt-2.5 h-2.5 w-52 overflow-hidden rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
              <div className="h-full origin-left scale-x-[0.99] rounded-full bg-[var(--accent)]" />
            </div>
          )}
        </div>

        <motion.button
          type="button"
          onPointerDown={(e) => { if (e.pointerType !== 'mouse' || e.button === 0) handleMainClick(); }}
          onClick={(e) => { if (e.detail === 0) handleMainClick(); }}
          whileTap={reducedMotion ? undefined : { scaleX: 1.04, scaleY: 0.94, y: 2 }}
          animate={ownedSet.has('shake') && clickCount > 0 && !reducedMotion ? { x: [0, -4, 4, 0] } : { x: 0 }}
          transition={padSpring}
          style={{ boxShadow: BTN_SHADOW }}
          className="relative z-10 min-h-[68px] touch-manipulation rounded-2xl border border-white/25 bg-gradient-to-b from-[#EF4444] to-[#B91C1C] px-10 py-5 font-display text-2xl font-bold text-white"
        >
          Click Me
          {ownedSet.has('notif') && (
            <span className="absolute -right-2.5 -top-2.5 rounded-full bg-[#2563EB] px-2 py-0.5 font-mono text-[11px] font-bold text-white shadow-[var(--shadow-sm)]">
              99+
            </span>
          )}
          {ownedSet.has('streak') && (
            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#FBBF24] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F172A] shadow-[var(--shadow-sm)]">
              STREAK 365
            </span>
          )}
        </motion.button>

        {floatText && ownedSet.has('float') && (
          <motion.span
            key={floatText.id}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 0.9 }}
            animate={{ opacity: 0, y: -32, scale: 1.08 }}
            transition={{ duration: reducedMotion ? 0 : 0.45 }}
            className="pointer-events-none relative z-10 font-mono text-lg font-bold tabular-nums text-[var(--accent)]"
          >
            {floatText.text}
          </motion.span>
        )}

        {ownedSet.has('popup') && (
          <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-lg bg-[#FEF08A] px-2.5 py-1 font-mono text-[10px] font-bold text-[#0F172A] shadow-[var(--shadow-sm)]">
            {ownedSet.has('banner') ? 'PUNCAK DOPAMIN' : 'HARUS KLIK'}
          </div>
        )}
      </div>

      <section className="space-y-2.5">
        <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">Upgrade Berikutnya</h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {nextUpgrades.map((u) => {
            const affordable = score >= u.cost;
            return (
              <button
                key={u.id}
                type="button"
                disabled={!affordable}
                onClick={() => buyUpgrade(u.id, u.cost)}
                className={`flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-between gap-3 rounded-2xl border p-3.5 text-left shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] ${
                  u.id === 'grass'
                    ? 'border-[#166534]/30 bg-[#DCFCE7] text-[#14532D]'
                    : affordable
                      ? 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-md)]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] opacity-70'
                }`}
              >
                <div>
                  <div className="font-mono text-[11px] font-bold text-[var(--accent)]">#{u.order}</div>
                  <div className="font-display text-sm font-bold">{u.name}</div>
                  <div className="text-xs opacity-85">{u.desc}</div>
                </div>
                <div className="shrink-0 rounded-lg bg-[#FBBF24] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[#0F172A]">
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
