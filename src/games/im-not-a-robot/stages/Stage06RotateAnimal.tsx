import { useState } from 'react';
import type { StageProps } from '../logic';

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
        <button type="button" onClick={() => rotate(-45)} className="tactile-btn-flat min-h-[44px] px-4 bg-[var(--bg-subtle)] font-bold text-sm touch-manipulation">
          Putar Kiri
        </button>
        <button type="button" onClick={() => rotate(45)} className="tactile-btn-flat min-h-[44px] px-4 bg-[var(--bg-subtle)] font-bold text-sm touch-manipulation">
          Putar Kanan
        </button>
      </div>
      <button type="button" onClick={verify} className="tactile-btn min-h-[44px] px-5 bg-[var(--accent)] text-[var(--accent-ink)] font-bold text-sm touch-manipulation">
        Sudah Tegak
      </button>
    </div>
  );
}
