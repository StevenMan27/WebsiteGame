import { useEffect, useRef, useState } from 'react';
import {
  checkTttWinner,
  pickTttBotMove,
  type StageProps,
  type TttCell,
} from '../logic';

export function Stage06RotateAnimal({ onPass, onFail }: StageProps) {
  const [angle, setAngle] = useState(() => [90, 135, 180, 225, 270][Math.floor(Math.random() * 5)] ?? 180);

  const rotate = (delta: number): void => {
    setAngle((a) => (a + delta + 360) % 360);
  };

  const verify = (): void => {
    if (angle % 360 === 0) onPass();
    else onFail(`Posisi masih miring ${angle}°. Putar hingga kepala hewan tegak.`);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Putar ikon kucing hingga berdiri tegak (telinga di atas, 0°).
      </p>
      <div className="w-36 h-36 rounded-2xl border border-[var(--border-strong)] bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] shadow-[var(--shadow-sm)] flex items-center justify-center">
        <svg viewBox="0 0 100 100" className="w-24 h-24 transition-transform duration-150" style={{ transform: `rotate(${angle}deg)` }} aria-label={`Ikon kucing pada sudut ${angle} derajat`}>
          <defs>
            <radialGradient id="cat-fur" cx="0.38" cy="0.32" r="0.72">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="65%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#C2410C" />
            </radialGradient>
          </defs>
          <path d="M22 48 L24 14 Q36 22 47 34 Z" fill="#EA580C" />
          <path d="M27 42 L28 21 Q36 27 42 35 Z" fill="#FECDD3" opacity="0.85" />
          <path d="M78 48 L76 14 Q64 22 53 34 Z" fill="#EA580C" />
          <path d="M73 42 L72 21 Q64 27 58 35 Z" fill="#FECDD3" opacity="0.85" />
          <ellipse cx="50" cy="57" rx="30" ry="27" fill="url(#cat-fur)" />
          <ellipse cx="35" cy="61" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.52" />
          <ellipse cx="65" cy="61" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.52" />
          <circle cx="39" cy="52" r="4.5" fill="#1E293B" />
          <circle cx="37.6" cy="50.5" r="1.5" fill="#FFFFFF" />
          <circle cx="61" cy="52" r="4.5" fill="#1E293B" />
          <circle cx="59.6" cy="50.5" r="1.5" fill="#FFFFFF" />
          <ellipse cx="50" cy="60.5" rx="3.4" ry="2.2" fill="#FB7185" />
          <path d="M41 67 Q46 72 50 66 Q54 72 59 67" fill="none" stroke="#7C2D12" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M16 56 L30 59 M16 64 L30 63 M84 56 L70 59 M84 64 L70 63" stroke="#9A3412" strokeWidth="1.8" strokeLinecap="round" opacity="0.72" />
        </svg>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => rotate(-45)} className="tactile-btn-flat min-h-[44px] px-4 bg-[var(--bg-subtle)] font-bold text-sm">
          Putar Kiri
        </button>
        <button type="button" onClick={() => rotate(45)} className="tactile-btn-flat min-h-[44px] px-4 bg-[var(--bg-subtle)] font-bold text-sm">
          Putar Kanan
        </button>
      </div>
      <button type="button" onClick={verify} className="tactile-btn min-h-[44px] px-5 bg-[var(--accent)] text-[var(--accent-ink)] font-bold text-sm">
        Sudah Tegak
      </button>
    </div>
  );
}

export function Stage07TicTacToe({ onPass, onFail }: StageProps) {
  const [board, setBoard] = useState<TttCell[]>(() => Array<TttCell>(9).fill(null));
  const [locked, setLocked] = useState(false);
  const [status, setStatus] = useState('Giliranmu (X). Menangkan 1 ronde.');
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const resetBoard = (msg: string): void => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setBoard(Array<TttCell>(9).fill(null));
      setLocked(false);
      setStatus(msg);
    }, 900);
  };

  const playCell = (idx: number): void => {
    if (locked || board[idx] !== null) return;
    const next = [...board];
    next[idx] = 'X';
    setBoard(next);
    const w1 = checkTttWinner(next);
    if (w1 === 'X') { onPass(); return; }
    if (w1 === 'draw') { setStatus('Seri! Ulangi papan...'); setLocked(true); resetBoard('Giliranmu (X). Coba lagi.'); return; }

    setLocked(true);
    setStatus('Bot berpikir...');
    timerRef.current = window.setTimeout(() => {
      const botIdx = pickTttBotMove(next);
      if (botIdx >= 0) next[botIdx] = 'O';
      setBoard([...next]);
      const w2 = checkTttWinner(next);
      if (w2 === 'O') {
        onFail('Bot menang ronde ini! Papan diulang.');
        resetBoard('Giliranmu (X). Menangkan 1 ronde.');
      } else if (w2 === 'draw') {
        setStatus('Seri! Ulangi papan...');
        resetBoard('Giliranmu (X). Coba lagi.');
      } else {
        setLocked(false);
        setStatus('Giliranmu (X).');
      }
    }, 280);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">{status}</p>
      <div className="grid grid-cols-3 gap-2 w-[240px]">
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            disabled={locked || cell !== null}
            onClick={() => playCell(i)}
            aria-label={`Kotak ${i + 1} ${cell ?? 'kosong'}`}
            className="tactile-btn-flat h-[74px] bg-[var(--bg-subtle)] font-mono text-3xl font-bold flex items-center justify-center"
          >
            <span className={cell === 'X' ? 'text-[var(--accent)]' : 'text-[var(--status-danger)]'}>
              {cell ?? ''}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

const HOLD_TARGET_MS = 2500;

export function Stage08MovingHold({ onPass, reducedMotion }: StageProps) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const holdMsRef = useRef(0);
  const holdingRef = useRef(false);
  const phaseRef = useRef(0);

  useEffect(() => {
    holdingRef.current = holding;
  }, [holding]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number): void => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!reducedMotion) {
        phaseRef.current += dt * (holdingRef.current ? 1.55 : 0.9);
        setPos({
          x: Math.sin(phaseRef.current) * 86,
          y: Math.cos(phaseRef.current * 1.4) * 34,
        });
      }
      if (holdingRef.current) {
        holdMsRef.current = Math.min(HOLD_TARGET_MS, holdMsRef.current + dt * 1000);
        setProgress(holdMsRef.current / HOLD_TARGET_MS);
        if (holdMsRef.current >= HOLD_TARGET_MS) {
          holdingRef.current = false;
          setHolding(false);
          onPass();
          return;
        }
      } else if (holdMsRef.current > 0) {
        holdMsRef.current = Math.max(0, holdMsRef.current - dt * 1800);
        setProgress(holdMsRef.current / HOLD_TARGET_MS);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [onPass, reducedMotion]);

  const pct = Math.round(progress * 100);

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Tahan lingkaran biru selama <strong>2.5 detik</strong> penuh ({pct}%).
      </p>
      <div className="w-full max-w-[320px] h-44 rounded-[10px] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] flex items-center justify-center overflow-hidden touch-none">
        <button
          type="button"
          onPointerDown={() => setHolding(true)}
          onPointerUp={() => setHolding(false)}
          onPointerLeave={() => setHolding(false)}
          onPointerCancel={() => setHolding(false)}
          style={{ transform: `translate(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px)` }}
          className={`w-20 h-20 rounded-full border-2 border-white/50 font-mono font-bold text-sm shadow-[var(--shadow-md)] select-none transition-colors ${
            holding ? 'bg-[#16A34A] text-white' : 'bg-[var(--accent)] text-[var(--accent-ink)]'
          }`}
        >
          {holding ? `${pct}%` : 'TAHAN'}
        </button>
      </div>
      <div className="w-full max-w-[320px] h-2.5 rounded-full border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] overflow-hidden">
        <div className="h-full bg-[#16A34A] origin-left" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  );
}

export function Stage09OddHue({ onPass, onFail }: StageProps) {
  const [oddIdx] = useState(() => Math.floor(Math.random() * 16));

  const pick = (idx: number): void => {
    if (idx === oddIdx) onPass();
    else onFail('Kotak itu warnanya identik. Cari yang sedikit lebih terang.');
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Pilih <strong>1 kotak</strong> dengan warna sedikit berbeda.
      </p>
      <div className="grid grid-cols-4 gap-2 w-full max-w-[280px]">
        {Array.from({ length: 16 }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => pick(i)}
            aria-label={`Kotak warna ${i + 1}`}
            className="aspect-square rounded-[8px] border-2 border-[var(--border-strong)] transition-transform active:scale-95"
            style={{ backgroundColor: i === oddIdx ? 'hsl(217, 78%, 62%)' : 'hsl(217, 78%, 53%)' }}
          />
        ))}
      </div>
    </div>
  );
}

export function Stage10CountTriangles({ onPass, onFail }: StageProps) {
  const [val, setVal] = useState('');

  const submit = (): void => {
    const num = Number(val.trim());
    if (Number.isInteger(num) && num === 6) onPass();
    else onFail('Hitung gabungan segitiga kecil, sedang, dan besar sekaligus.');
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Berapa <strong>total segitiga</strong> (termasuk gabungan) pada diagram ini?
      </p>
      <svg viewBox="0 0 220 155" className="w-[240px] rounded-2xl border border-[var(--border-strong)] bg-gradient-to-b from-[#EFF6FF] to-[#F8FAFC] shadow-[var(--shadow-sm)]" aria-label="Segitiga dibagi menjadi tiga bagian dari puncak ke alas">
        <polygon points="110,16 20,138 200,138" fill="#BFDBFE" stroke="#1D4ED8" strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points="110,16 80,138 140,138" fill="#93C5FD" opacity="0.45" />
        <line x1="110" y1="16" x2="80" y2="138" stroke="#1E40AF" strokeWidth="2.2" />
        <line x1="110" y1="16" x2="140" y2="138" stroke="#1E40AF" strokeWidth="2.2" />
      </svg>
      <div className="flex gap-2 w-full max-w-[240px]">
        <input
          type="number"
          inputMode="numeric"
          value={val}
          onChange={(e) => setVal(e.target.value.slice(0, 4))}
          onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
          placeholder="Jumlah..."
          aria-label="Masukkan jumlah segitiga"
          className="flex-1 min-h-[44px] px-3 rounded-[8px] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] font-mono text-base font-bold"
        />
        <button type="button" onClick={submit} className="tactile-btn min-h-[44px] px-4 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold">
          Cek
        </button>
      </div>
    </div>
  );
}
