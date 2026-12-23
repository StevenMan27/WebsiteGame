import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { GameShell } from '../../app/components/GameShell';
import { sanitizeUserText } from '../../engine/security';
import { useSound } from '../../engine/useSound';
import { formatDurationMs } from '../../engine/mathUtils';
import { updateBestScore } from '../../engine/useStorage';
import { meta } from './meta';
import {
  CAPTCHA_CODES, CHICK_SYMBOL, COLOR_TARGETS, EGG_SYMBOL,
  FIRE_SYMBOL, FLAGS, WORM_SYMBOL, getCurrentMoonPhase,
} from './data';
import {
  consumeOneWorm, countCodePoints, countSymbol, evaluatePasswordRules,
  formatTimeHHMM, spreadFireStep, sumDigits,
} from './rules';
import { RuleCard } from './RuleCard';

type GamePhase = 'playing' | 'won' | 'lost';

function pickRandom<T>(items: readonly T[], fallback: T): T {
  return items[Math.floor(Math.random() * items.length)] ?? fallback;
}

export default function ThePasswordGame() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();

  const [captcha, setCaptcha] = useState(() => pickRandom(CAPTCHA_CODES, 'k9p4x'));
  const [color] = useState(() => pickRandom(COLOR_TARGETS, { name: 'Biru Kobalt', hex: '#2563EB' }));
  const [flag] = useState(() => pickRandom(FLAGS, { id: 'id', country: 'Indonesia', capital: 'Jakarta', aliases: ['jakarta'], pattern: 'h2', colors: ['#DC2626', '#FFFFFF', '#DC2626'] }));
  const [moon] = useState(() => getCurrentMoonPhase());
  const [timeHHMM, setTimeHHMM] = useState(() => formatTimeHHMM());
  const [password, setPassword] = useState('');
  const [unlocked, setUnlocked] = useState(1);
  const [chickHatched, setChickHatched] = useState(false);
  const [phase, setPhase] = useState<GamePhase>('playing');
  const [lossReason, setLossReason] = useState('');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const startedAtRef = useRef<number>(Date.now());
  const fireSpawnedRef = useRef(false);
  const hatchDoneRef = useRef(false);
  const eggSeenRef = useRef(false);
  const hiddenRef = useRef(typeof document !== 'undefined' ? document.hidden : false);
  const passwordRef = useRef(password);
  passwordRef.current = password;

  const rules = useMemo(
    () => evaluatePasswordRules(password, { captcha, color, flag, moon, timeHHMM, chickHatched }),
    [captcha, chickHatched, color, flag, moon, password, timeHHMM],
  );

  useEffect(() => {
    const onVis = (): void => { hiddenRef.current = document.hidden; };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      if (hiddenRef.current) return;
      setTimeHHMM(formatTimeHHMM());
      setElapsedMs(Date.now() - startedAtRef.current);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  // Unlock next rule whenever all currently active rules are satisfied.
  useEffect(() => {
    if (phase !== 'playing') return;
    const active = rules.slice(0, unlocked);
    if (unlocked < 20 && active.every((r) => r.passed)) {
      setUnlocked((prev) => Math.min(20, prev + 1));
      sound.success();
    }
  }, [phase, rules, sound, unlocked]);

  // Trigger Rule 16 fire spawn and Rule 17 egg hatch once unlocked.
  useEffect(() => {
    if (phase !== 'playing') return;
    if (unlocked >= 16 && !fireSpawnedRef.current) {
      fireSpawnedRef.current = true;
      setPassword((prev) => (prev.includes(FIRE_SYMBOL) ? prev : `${prev}${FIRE_SYMBOL}`));
      sound.error();
    }
    if (unlocked >= 17 && !hatchDoneRef.current) {
      hatchDoneRef.current = true;
      setChickHatched(true);
      setPassword((prev) => {
        if (prev.includes(EGG_SYMBOL)) return prev.replace(EGG_SYMBOL, CHICK_SYMBOL);
        return prev.includes(CHICK_SYMBOL) ? prev : `${prev}${CHICK_SYMBOL}`;
      });
      sound.milestone();
    }
  }, [phase, sound, unlocked]);

  // Track egg/chick removal loss after Rule 15 is active.
  useEffect(() => {
    if (phase !== 'playing' || unlocked < 15) return;
    const hasEgg = password.includes(EGG_SYMBOL);
    const hasChick = password.includes(CHICK_SYMBOL);
    if (hasEgg || hasChick) {
      eggSeenRef.current = true;
      return;
    }
    if (eggSeenRef.current && !hasEgg && !hasChick) {
      setPhase('lost');
      setLossReason(chickHatched ? 'Anak ayam terhapus dari password!' : 'Telur terhapus dari password!');
      sound.error();
    }
  }, [chickHatched, password, phase, sound, unlocked]);

  // Rule 16 fire spreads every 4 seconds until all flames are removed.
  useEffect(() => {
    if (phase !== 'playing' || unlocked < 16) return;
    const id = window.setInterval(() => {
      if (hiddenRef.current || !passwordRef.current.includes(FIRE_SYMBOL)) return;
      const result = spreadFireStep(passwordRef.current);
      if (result.burnedEgg) {
        setPassword(result.next);
        setPhase('lost');
        setLossReason('Api berhasil membakar telur/anak ayam di dalam password!');
        sound.error();
        return;
      }
      setPassword(result.next);
      sound.error();
    }, 4000);
    return () => window.clearInterval(id);
  }, [phase, sound, unlocked]);

  // Rule 17 chick eats 1 worm every 18 seconds.
  useEffect(() => {
    if (phase !== 'playing' || !chickHatched) return;
    const id = window.setInterval(() => {
      if (hiddenRef.current) return;
      const result = consumeOneWorm(passwordRef.current);
      if (result.starved) {
        setPhase('lost');
        setLossReason('Anak ayam kelaparan karena tidak ada cacing tersisa!');
        sound.error();
        return;
      }
      setPassword(result.next);
      sound.click();
    }, 18_000);
    return () => window.clearInterval(id);
  }, [chickHatched, phase, sound]);

  const handleChange = useCallback((raw: string) => {
    const endsWithSpace = raw.endsWith(' ');
    const clean = sanitizeUserText(raw, 40);
    // Keep one trailing space so multi-word moon names can be typed naturally.
    if (endsWithSpace && clean.length > 0 && clean.length < 40) {
      setPassword(`${clean} `);
      return;
    }
    setPassword(clean);
  }, []);

  const insertText = useCallback((snippet: string) => {
    setPassword((prev) => sanitizeUserText(`${prev}${snippet}`, 40));
    sound.click();
  }, [sound]);

  const handleRefreshCaptcha = useCallback(() => {
    setCaptcha((prev) => {
      const pool = CAPTCHA_CODES.filter((c) => c !== prev);
      return pickRandom(pool, 'm7q2r');
    });
    sound.click();
  }, [sound]);

  const handleReset = useCallback(() => {
    setPassword('');
    setUnlocked(1);
    setChickHatched(false);
    setPhase('playing');
    setLossReason('');
    setElapsedMs(0);
    setIsNewBest(false);
    fireSpawnedRef.current = false;
    hatchDoneRef.current = false;
    eggSeenRef.current = false;
    startedAtRef.current = Date.now();
    setTimeHHMM(formatTimeHHMM());
    sound.click();
  }, [sound]);

  const handleConfirmFinal = useCallback(() => {
    const finalMs = Date.now() - startedAtRef.current;
    setElapsedMs(finalMs);
    setPhase('won');
    sound.milestone();
    setIsNewBest(updateBestScore(meta.slug, finalMs, { mode: 'lower', label: formatDurationMs(finalMs, false) }));
  }, [sound]);

  const allPassed = rules.every((r) => r.passed);
  const visibleRules = useMemo(() => {
    const active = rules.slice(0, unlocked);
    const failed = active.filter((r) => !r.passed).sort((a, b) => a.id - b.id);
    const passed = active.filter((r) => r.passed).sort((a, b) => b.id - a.id);
    return [...failed, ...passed];
  }, [rules, unlocked]);

  const charCount = countCodePoints(password);
  const digitTotal = sumDigits(password);
  const wormCount = countSymbol(password, WORM_SYMBOL);

  const hud = (
    <>
      <span className="px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] font-bold">
        {rules.filter((r) => r.passed).length}/20
      </span>
      <span className="hidden sm:inline px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
        Pjg {charCount}
      </span>
      <span className="hidden md:inline px-2.5 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
        Digit {digitTotal}
      </span>
    </>
  );

  return (
    <GameShell meta={meta} hud={hud} onReset={handleReset}>
      <div className="max-w-[720px] mx-auto flex flex-col gap-4 pb-8">
        {phase === 'won' && (
          <div role="status" aria-live="polite" className="tactile-card p-6 text-center flex flex-col items-center gap-3 bg-[#F0FDF4] text-[#14532D]">
            {isNewBest && (
              <span className="px-3 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[#FEF08A] text-[#713F12] text-xs font-bold">
                NEW BEST!
              </span>
            )}
            <h2 className="text-2xl font-bold">Password Final Terverifikasi!</h2>
            <p className="text-sm font-semibold">
              Seluruh 20 aturan terpenuhi bersamaan dalam <strong className="font-mono">{formatDurationMs(elapsedMs, false)}</strong>.
            </p>
            <button type="button" onClick={handleReset} className="tactile-btn touch-manipulation min-h-[44px] px-5 bg-[var(--accent)] text-[var(--accent-ink)] font-bold text-sm">
              Main Lagi
            </button>
          </div>
        )}

        {phase === 'lost' && (
          <div role="status" aria-live="polite" className="tactile-card p-6 text-center flex flex-col items-center gap-3 bg-[#FEF2F2] text-[#7F1D1D]">
            <h2 className="text-2xl font-bold">Game Over</h2>
            <p className="text-sm font-semibold">{lossReason}</p>
            <button type="button" onClick={handleReset} className="tactile-btn touch-manipulation min-h-[44px] px-5 bg-[var(--accent)] text-[var(--accent-ink)] font-bold text-sm">
              Ulangi dari Awal
            </button>
          </div>
        )}

        {phase === 'playing' && (
          <>
            <p role="status" aria-live="polite" className="sr-only">
              {rules.filter((r) => r.passed).length} dari 20 aturan terpenuhi. Aturan aktif: {unlocked}.
            </p>
            <div className="tactile-card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="pw-input" className="text-sm font-bold">Masukkan Password</label>
                <span className="font-mono text-xs font-bold text-[var(--text-secondary)] tabular-nums">
                  {charCount} / 40 karakter · {timeHHMM}
                </span>
              </div>
              <textarea
                id="pw-input"
                rows={3}
                maxLength={40}
                value={password}
                onChange={(e) => handleChange(e.target.value)}
                placeholder="Mulai ketik password di sini..."
                className="w-full min-h-[44px] touch-manipulation p-3 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] font-mono text-base leading-relaxed resize-y"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => insertText(EGG_SYMBOL)} className="tactile-btn-flat touch-manipulation min-h-[44px] px-3 bg-[var(--bg-subtle)] text-xs font-bold">+ Telur ({EGG_SYMBOL})</button>
                <button type="button" onClick={() => insertText(WORM_SYMBOL)} className="tactile-btn-flat touch-manipulation min-h-[44px] px-3 bg-[var(--bg-subtle)] text-xs font-bold">+ Cacing ({WORM_SYMBOL}) {chickHatched ? `[${wormCount}]` : ''}</button>
                <button type="button" onClick={() => insertText(moon.symbol)} className="tactile-btn-flat touch-manipulation min-h-[44px] px-3 bg-[var(--bg-subtle)] text-xs font-bold">+ Bulan ({moon.symbol})</button>
                <button type="button" onClick={() => insertText(timeHHMM)} className="tactile-btn-flat touch-manipulation min-h-[44px] px-3 bg-[var(--bg-subtle)] font-mono text-xs font-bold">+ Jam ({timeHHMM})</button>
                {allPassed && (
                  <button type="button" onClick={handleConfirmFinal} className="tactile-btn touch-manipulation min-h-[44px] px-4 ml-auto bg-[#16A34A] text-white text-xs font-bold">Konfirmasi Password Final</button>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-3">
              {visibleRules.map((rule) => (
                <RuleCard key={rule.id} rule={rule} captcha={captcha} color={color} flag={flag} reducedMotion={reducedMotion} onRefreshCaptcha={handleRefreshCaptcha} onInsertText={insertText} />
              ))}
            </div>
          </>
        )}
      </div>
    </GameShell>
  );
}
