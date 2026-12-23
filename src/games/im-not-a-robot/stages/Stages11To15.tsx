import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { sanitizeUserText } from '../../../engine/security';
import {
  REVERSED_WORDS,
  normalizeTextAnswer,
  reverseString,
  type StageProps,
} from '../logic';

export function Stage11WigglySlider({ onPass }: StageProps) {
  const [value, setValue] = useState(32);
  const [holdPct, setHoldPct] = useState(0);
  const valRef = useRef(32);
  const holdRef = useRef(0);
  const passedRef = useRef(false);

  useEffect(() => {
    valRef.current = value;
  }, [value]);

  useEffect(() => {
    let driftTick = 0;
    const id = window.setInterval(() => {
      if (passedRef.current || document.hidden) return;
      driftTick += 1;
      if (valRef.current === 67) {
        holdRef.current += 80;
        setHoldPct(Math.min(100, Math.round((holdRef.current / 800) * 100)));
        if (holdRef.current >= 800) {
          passedRef.current = true;
          onPass();
        }
        return;
      }
      if (holdRef.current !== 0) {
        holdRef.current = 0;
        setHoldPct(0);
      }
      if (driftTick % 4 === 0) {
        const delta = driftTick % 8 === 0 ? -1 : 1;
        setValue((prev) => Math.max(0, Math.min(100, prev + delta)));
      }
    }, 80);
    return () => window.clearInterval(id);
  }, [onPass]);

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Tahan slider tepat di angka <strong>67</strong> selama 0.8 detik!
      </p>
      <div className={`font-mono text-4xl font-bold tabular-nums ${value === 67 ? 'text-[var(--status-success)]' : 'text-[var(--text-primary)]'}`}>
        {value}
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        aria-label="Slider target angka 67"
        className="w-full max-w-[300px] min-h-[44px] accent-[var(--accent)] touch-manipulation"
      />
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setValue((v) => Math.max(0, v - 1))} className="tactile-btn-flat min-h-[44px] min-w-[44px] px-3 bg-[var(--bg-subtle)] font-mono font-bold touch-manipulation">
          -1
        </button>
        <button type="button" onClick={() => setValue((v) => Math.min(100, v + 1))} className="tactile-btn-flat min-h-[44px] min-w-[44px] px-3 bg-[var(--bg-subtle)] font-mono font-bold touch-manipulation">
          +1
        </button>
      </div>
      <div className="w-full max-w-[300px] h-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] overflow-hidden">
        <div className="h-full bg-[#16A34A] origin-left transition-transform duration-100" style={{ transform: `scaleX(${holdPct / 100})` }} />
      </div>
    </div>
  );
}

export function Stage12PendulumStop({ onPass, onFail, reducedMotion }: StageProps) {
  const phaseRef = useRef(0);
  const posRef = useRef(50);
  const needleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number): void => {
      if (document.hidden) {
        last = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      phaseRef.current += dt * (reducedMotion ? 1.6 : 2.9);
      const next = 50 + Math.sin(phaseRef.current) * 46;
      posRef.current = next;
      if (needleRef.current) needleRef.current.style.left = `${next}%`;
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const stop = (): void => {
    if (posRef.current >= 42 && posRef.current <= 58) onPass();
    else onFail(`Meleset di ${Math.round(posRef.current)}% - incar zona hijau 42%-58%.`);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Hentikan jarum tepat di <strong>zona hijau tengah</strong>.
      </p>
      <div className="relative w-full max-w-[320px] h-14 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] overflow-hidden">
        <div className="absolute top-0 bottom-0 left-[42%] bg-[#22C55E]/40 border-x border-[#15803D]" style={{ width: '16%' }} />
        <div
          ref={needleRef}
          className="absolute top-1 bottom-1 w-2 -ml-1 rounded-full bg-[#0F172A] dark:bg-[#F8FAFC]"
          style={{ left: '50%' }}
        />
      </div>
      <button type="button" onClick={stop} className="tactile-btn min-h-[44px] px-6 bg-[var(--accent)] text-[var(--accent-ink)] font-bold text-sm touch-manipulation">
        HENTIKAN
      </button>
    </div>
  );
}

const REVERSE_INPUT_MAX = 24;

export function Stage13ReverseWord({ onPass, onFail }: StageProps) {
  const [word] = useState(() => REVERSED_WORDS[Math.floor(Math.random() * REVERSED_WORDS.length)] ?? 'MANUSIA');
  const [val, setVal] = useState('');

  const submit = (): void => {
    if (normalizeTextAnswer(val) === reverseString(word)) onPass();
    else onFail(`Belum benar. Tulis "${word}" dari huruf terakhir ke huruf pertama.`);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Ketik kata di bawah ini secara <strong>terbalik</strong>:
      </p>
      <div className="px-5 py-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] font-mono text-2xl font-bold tracking-widest">
        {word}
      </div>
      <div className="flex gap-2 w-full max-w-[300px]">
        <input
          type="text"
          value={val}
          maxLength={REVERSE_INPUT_MAX}
          onChange={(e) => setVal(sanitizeUserText(e.target.value, REVERSE_INPUT_MAX))}
          onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
          placeholder="Ketik terbalik..."
          aria-label="Ketik kata terbalik"
          className="flex-1 min-h-[44px] px-3 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] font-mono uppercase text-sm font-bold"
        />
        <button type="button" onClick={submit} className="tactile-btn min-h-[44px] px-4 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold touch-manipulation">
          Cek
        </button>
      </div>
    </div>
  );
}

export function Stage14OddFace({ onPass, onFail }: StageProps) {
  const [oddIdx] = useState(() => Math.floor(Math.random() * 25));

  const pick = (idx: number): void => {
    if (idx === oddIdx) onPass();
    else onFail('Wajah itu sama seperti lainnya. Perhatikan mulut & matanya.');
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Temukan <strong>1 wajah berbeda</strong> di antara 25 wajah ini.
      </p>
      <div className="grid grid-cols-5 gap-1.5 w-full max-w-[290px]">
        {Array.from({ length: 25 }, (_, i) => {
          const isOdd = i === oddIdx;
          return (
            <button
              key={i}
              type="button"
              onClick={() => pick(i)}
              aria-label={`Wajah ${i + 1}`}
              className="aspect-square rounded-xl border border-[#FCD34D]/60 bg-gradient-to-br from-[#FEF9C3] to-[#FEF08A] shadow-[var(--shadow-sm)] flex items-center justify-center transition-transform [@media(hover:hover)_and_(pointer:fine)]:hover:scale-105 active:scale-95 touch-manipulation"
            >
              <svg viewBox="0 0 40 40" className="w-8 h-8" aria-hidden="true">
                <defs>
                  <radialGradient id={`of-${i}`} cx="0.35" cy="0.3" r="0.72">
                    <stop offset="0%" stopColor="#FEF08A" />
                    <stop offset="70%" stopColor="#FACC15" />
                    <stop offset="100%" stopColor="#CA8A04" />
                  </radialGradient>
                </defs>
                <circle cx="20" cy="20" r="15.5" fill={`url(#of-${i})`} />
                <ellipse cx="12.5" cy="22.5" rx="2.6" ry="1.5" fill="#FB7185" opacity="0.45" />
                <ellipse cx="27.5" cy="22.5" rx="2.6" ry="1.5" fill="#FB7185" opacity="0.45" />
                <circle cx="14.5" cy="16" r="2.1" fill="#451A03" />
                <circle cx="13.8" cy="15.2" r="0.7" fill="#FFFFFF" />
                <circle cx="25.5" cy="16" r="2.1" fill="#451A03" />
                <circle cx="24.8" cy="15.2" r="0.7" fill="#FFFFFF" />
                {isOdd ? (
                  <path d="M14 27 Q20 22 26 27" fill="none" stroke="#451A03" strokeWidth="2.3" strokeLinecap="round" />
                ) : (
                  <path d="M14 24 Q20 29.5 26 24" fill="none" stroke="#451A03" strokeWidth="2.3" strokeLinecap="round" />
                )}
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Stage15BlindHold({ onPass, onFail }: StageProps) {
  const [holding, setHolding] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);
  const startRef = useRef<number | null>(null);

  const handleDown = (e: ReactPointerEvent<HTMLButtonElement>): void => {
    if (startRef.current !== null) return;
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore capture failures on synthetic pointers
      }
    }
    startRef.current = performance.now();
    setHolding(true);
    setLastResult(null);
  };

  const handleUp = (e: ReactPointerEvent<HTMLButtonElement>): void => {
    if (e.currentTarget.hasPointerCapture && e.currentTarget.hasPointerCapture(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore release failures
      }
    }
    if (startRef.current === null) return;
    const elapsed = performance.now() - startRef.current;
    startRef.current = null;
    setHolding(false);
    if (elapsed >= 4000 && elapsed <= 5000) {
      onPass();
      return;
    }
    const sec = (elapsed / 1000).toFixed(2);
    setLastResult(`Kamu menahan ${sec} detik.`);
    onFail(`Kamu menahan ${sec} detik - target tepat 4.00 s.d. 5.00 detik.`);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)] text-center">
        Tahan tombol di bawah antara <strong>4.0 - 5.0 detik</strong> lalu lepas (tanpa angka timer!).
      </p>
      <button
        type="button"
        aria-label="Tahan tombol lalu lepas antara 4 dan 5 detik"
        aria-pressed={holding}
        onPointerDown={handleDown}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        className={`tactile-btn w-44 h-44 rounded-full font-bold text-base select-none touch-none touch-manipulation ${
          holding
            ? 'bg-[#16A34A] text-white'
            : 'bg-[var(--accent)] text-[var(--accent-ink)]'
        }`}
      >
        {holding ? 'LEPAS DI 4-5 DETIK' : 'TAHAN TOMBOL'}
      </button>
      {lastResult && (
        <p role="status" aria-live="polite" className="font-mono text-xs font-bold text-[var(--status-danger)] tabular-nums">
          {lastResult}
        </p>
      )}
    </div>
  );
}
