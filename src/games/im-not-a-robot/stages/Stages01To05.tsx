import { useCallback, useEffect, useRef, useState } from 'react';
import {
  generateCaptchaCode,
  normalizeTextAnswer,
  setsEqual,
  type StageProps,
} from '../logic';

const TL_TARGETS: readonly number[] = [1, 4, 6];
const BIKE_TARGETS: readonly number[] = [2, 3, 5];

function TrafficTileSvg({ hasLight, seed }: { hasLight: boolean; seed: number }) {
  return (
    <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id={`tl-sky-${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={seed % 2 === 0 ? '#DBEAFE' : '#E0F2FE'} />
          <stop offset="100%" stopColor="#F1F5F9" />
        </linearGradient>
        <linearGradient id={`tl-road-${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>
      <rect width="80" height="80" fill={`url(#tl-sky-${seed})`} />
      <rect x="0" y="58" width="80" height="22" fill={`url(#tl-road-${seed})`} />
      <line x1="0" y1="68" x2="80" y2="68" stroke="#F8FAFC" strokeWidth="1.5" strokeDasharray="8 6" opacity="0.5" />
      {hasLight ? (
        <g>
          <rect x="37.5" y="46" width="5" height="24" fill="#475569" />
          <rect x="26" y="10" width="28" height="44" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="1.2" />
          <circle cx="40" cy="21" r="6.2" fill="#EF4444" opacity="0.28" />
          <circle cx="40" cy="21" r="4.4" fill="#EF4444" />
          <circle cx="38.5" cy="19.5" r="1.3" fill="#FECACA" />
          <circle cx="40" cy="32" r="6.2" fill="#FACC15" opacity="0.28" />
          <circle cx="40" cy="32" r="4.4" fill="#FACC15" />
          <circle cx="38.5" cy="30.5" r="1.3" fill="#FEF9C3" />
          <circle cx="40" cy="43" r="6.2" fill="#22C55E" opacity="0.28" />
          <circle cx="40" cy="43" r="4.4" fill="#22C55E" />
          <circle cx="38.5" cy="41.5" r="1.3" fill="#DCFCE7" />
        </g>
      ) : (
        <g>
          <rect x={14 + (seed % 3) * 8} y="24" width="30" height="36" fill="#64748B" rx="3" />
          <rect x={20 + (seed % 3) * 8} y="32" width="6" height="7" rx="1.5" fill="#E0F2FE" />
          <rect x={31 + (seed % 3) * 8} y="32" width="6" height="7" rx="1.5" fill="#E0F2FE" />
          <rect x={20 + (seed % 3) * 8} y="44" width="6" height="7" rx="1.5" fill="#FEF3C7" opacity="0.85" />
          <circle cx="62" cy="46" r="11" fill="#22C55E" opacity="0.72" />
          <circle cx="58" cy="42" r="6" fill="#4ADE80" opacity="0.5" />
        </g>
      )}
    </svg>
  );
}

export function Stage01TrafficLight({ onPass, onFail }: StageProps) {
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const toggle = (idx: number): void => {
    setSelected((prev) => { const n = new Set(prev); n.has(idx) ? n.delete(idx) : n.add(idx); return n; });
  };
  const check = (): void => {
    if (setsEqual(selected, TL_TARGETS)) onPass();
    else onFail('Periksa kembali seluruh kotak yang berisi lampu lalu lintas.');
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Pilih semua kotak yang menampilkan <strong>lampu lalu lintas</strong>.
      </p>
      <div className="grid grid-cols-3 gap-2 max-w-[300px] mx-auto w-full">
        {Array.from({ length: 9 }, (_, i) => {
          const active = selected.has(i);
          return (
            <button key={i} type="button" onClick={() => toggle(i)} aria-pressed={active} aria-label={`Ubin ${i + 1}`}
              className={`relative aspect-square rounded-[8px] overflow-hidden border-[3px] transition-transform active:scale-95 ${active ? 'border-[var(--accent)] scale-[0.94]' : 'border-[var(--border-strong)]'}`}>
              <TrafficTileSvg hasLight={TL_TARGETS.includes(i)} seed={i} />
              {active && <span className="absolute top-1 right-1 w-6 h-6 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold flex items-center justify-center border border-[var(--border-strong)]">OK</span>}
            </button>
          );
        })}
      </div>
      <button type="button" onClick={check} className="tactile-btn min-h-[44px] px-5 bg-[var(--accent)] text-[var(--accent-ink)] font-bold text-sm self-center">
        Verifikasi Ubin
      </button>
    </div>
  );
}

function BikeTileSvg({ idx }: { idx: number }) {
  const isFullBike = idx === 2 || idx === 3;
  const isEdgeBar = idx === 5;
  return (
    <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id={`bk-sky-${idx}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={idx % 2 === 0 ? '#E2E8F0' : '#DBEAFE'} />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
      </defs>
      <rect width="80" height="80" fill={`url(#bk-sky-${idx})`} />
      <rect x="0" y="56" width="80" height="24" fill="#CBD5E1" />
      {isFullBike && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="40" cy="64" rx="26" ry="3.5" fill="#0F172A" opacity="0.14" stroke="none" />
          <circle cx="23" cy="52" r="12" stroke="#1E293B" strokeWidth="2.6" />
          <circle cx="23" cy="52" r="2.2" fill="#64748B" stroke="none" />
          <circle cx="57" cy="52" r="12" stroke="#1E293B" strokeWidth="2.6" />
          <circle cx="57" cy="52" r="2.2" fill="#64748B" stroke="none" />
          <path d="M23 52 L38 35 L52 35 L57 52 M38 35 L42 52 L23 52 M52 35 L50 25 H58" stroke="#2563EB" strokeWidth="2.8" />
          <path d="M33 31 H41" stroke="#0F172A" strokeWidth="3" />
        </g>
      )}
      {isEdgeBar && (
        <g stroke="#2563EB" strokeWidth="3.2" fill="none" strokeLinecap="round">
          <path d="M-4 32 H16 L20 26 H10" />
          <circle cx="10" cy="52" r="12" stroke="#1E293B" strokeWidth="2.6" strokeDasharray="36 40" />
          <text x="48" y="42" fontSize="9" fontWeight="600" fill="#64748B" stroke="none" fontFamily="sans-serif">
            Trotoar
          </text>
        </g>
      )}
      {!isFullBike && !isEdgeBar && (
        <g>
          <ellipse cx="40" cy="63" rx="22" ry="3.5" fill="#0F172A" opacity="0.14" />
          <path d="M16 40 L24 31 H52 L64 40 V54 H16 Z" fill="#64748B" />
          <rect x="25" y="34" width="26" height="8" rx="2" fill="#DBEAFE" opacity="0.85" />
          <circle cx="26" cy="56" r="7" fill="#1E293B" />
          <circle cx="26" cy="56" r="3" fill="#CBD5E1" />
          <circle cx="54" cy="56" r="7" fill="#1E293B" />
          <circle cx="54" cy="56" r="3" fill="#CBD5E1" />
        </g>
      )}
    </svg>
  );
}

export function Stage02Bicycle({ onPass, onFail }: StageProps) {
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const toggle = (idx: number): void => {
    setSelected((prev) => { const n = new Set(prev); n.has(idx) ? n.delete(idx) : n.add(idx); return n; });
  };
  const check = (): void => {
    if (setsEqual(selected, BIKE_TARGETS)) onPass();
    else onFail('Amati tepi ubin juga — ada 1 ujung stang sepeda kecil!');
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Pilih semua kotak berisi <strong>sepeda</strong> (termasuk bagian kecil di tepi ubin).
      </p>
      <div className="grid grid-cols-3 gap-2 max-w-[300px] mx-auto w-full">
        {Array.from({ length: 9 }, (_, i) => {
          const active = selected.has(i);
          return (
            <button key={i} type="button" onClick={() => toggle(i)} aria-pressed={active} aria-label={`Ubin sepeda ${i + 1}`}
              className={`relative aspect-square rounded-[8px] overflow-hidden border-[3px] transition-transform active:scale-95 ${active ? 'border-[var(--accent)] scale-[0.94]' : 'border-[var(--border-strong)]'}`}>
              <BikeTileSvg idx={i} />
            </button>
          );
        })}
      </div>
      <button type="button" onClick={check} className="tactile-btn min-h-[44px] px-5 bg-[var(--accent)] text-[var(--accent-ink)] font-bold text-sm self-center">
        Verifikasi Sepeda
      </button>
    </div>
  );
}

export function Stage03DistortedText({ onPass, onFail }: StageProps) {
  const [code, setCode] = useState(() => generateCaptchaCode(6));
  const [value, setValue] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const renderCanvas = useCallback((text: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, 260, 76);
    for (let i = 0; i < 6; i += 1) {
      ctx.strokeStyle = i % 2 === 0 ? '#94A3B8' : '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 10 + i * 11);
      ctx.bezierCurveTo(90, (i * 19) % 70, 170, 70 - ((i * 17) % 60), 260, 12 + ((i * 13) % 58));
      ctx.stroke();
    }
    ctx.font = 'bold 34px monospace';
    ctx.textBaseline = 'middle';
    text.split('').forEach((ch, idx) => {
      ctx.save();
      const x = 28 + idx * 37;
      const y = 38 + (idx % 2 === 0 ? -4 : 5);
      const rot = (idx % 2 === 0 ? -1 : 1) * 0.16;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = idx % 3 === 0 ? '#1D4ED8' : '#0F172A';
      ctx.fillText(ch, -10, 0);
      ctx.restore();
    });
  }, []);

  useEffect(() => {
    renderCanvas(code);
  }, [code, renderCanvas]);

  const submit = (): void => {
    if (normalizeTextAnswer(value) === code) onPass();
    else onFail('Teks belum cocok (huruf besar/kecil bebas).');
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Ketik 6 karakter yang tampil pada gambar (bebas huruf besar/kecil).
      </p>
      <div className="flex items-center gap-2">
        <canvas ref={canvasRef} width={260} height={76} className="rounded-[8px] border-2 border-[var(--border-strong)] bg-[#F8FAFC] max-w-full" />
        <button
          type="button"
          onClick={() => { setCode(generateCaptchaCode(6)); setValue(''); }}
          className="tactile-btn-flat min-h-[44px] px-3 text-xs font-bold bg-[var(--bg-subtle)]"
        >
          Acak
        </button>
      </div>
      <div className="flex gap-2 w-full max-w-[300px]">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value.slice(0, 12))}
          onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
          placeholder="Masukkan 6 karakter"
          aria-label="Ketik teks CAPTCHA"
          className="flex-1 min-h-[44px] px-3 rounded-[8px] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] font-mono uppercase text-sm font-bold"
        />
        <button type="button" onClick={submit} className="tactile-btn min-h-[44px] px-4 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold">
          Cek
        </button>
      </div>
    </div>
  );
}

export function Stage04SliderPuzzle({ onPass, onFail }: StageProps) {
  const [target] = useState(() => 95 + Math.floor(Math.random() * 110));
  const [pos, setPos] = useState(12);

  const verify = (): void => {
    if (Math.abs(pos - target) <= 6) onPass();
    else onFail(`Selisih ${Math.round(Math.abs(pos - target))}px — toleransi maksimal ±6px.`);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Geser potongan biru agar masuk tepat ke lubang target (±6px).
      </p>
      <div className="relative w-full max-w-[280px] h-28 rounded-2xl border border-[var(--border-strong)] bg-gradient-to-br from-[#DBEAFE] to-[#E2E8F0] overflow-hidden shadow-inner">
        <div className="absolute top-8 w-12 h-12 rounded-xl border-2 border-dashed border-[#0F172A]/45 bg-[#0F172A]/12" style={{ left: `${target}px` }} />
        <div className="absolute top-8 w-12 h-12 rounded-xl border border-white/50 bg-[#2563EB] shadow-[0_6px_14px_rgba(37,99,235,0.4)]" style={{ left: `${pos}px` }} />
      </div>
      <input type="range" min={0} max={228} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Posisi potongan puzzle" className="w-full max-w-[280px] accent-[var(--accent)]" />
      <button type="button" onClick={verify} className="tactile-btn min-h-[44px] px-5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold">
        Lepas & Verifikasi
      </button>
    </div>
  );
}

const DODGE_POSITIONS: readonly { x: number; y: number }[] = [
  { x: 0, y: 0 },
  { x: 76, y: -38 },
  { x: -72, y: 34 },
  { x: 64, y: 38 },
];

export function Stage05RunawayButton({ onPass }: StageProps) {
  const [dodges, setDodges] = useState(0);
  const pos = DODGE_POSITIONS[Math.min(dodges, 3)] ?? { x: 0, y: 0 };

  const handleClick = (): void => {
    if (dodges < 3) {
      setDodges((d) => d + 1);
      return;
    }
    onPass();
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm font-semibold text-[var(--text-secondary)]">
        Tekan tombol <strong>Lanjutkan</strong>. ({Math.min(dodges, 3)}/3 hindaran terlewati)
      </p>
      <div className="relative w-full max-w-[320px] h-44 rounded-[10px] border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] flex items-center justify-center overflow-hidden">
        <button
          type="button"
          onClick={handleClick}
          style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
          className="tactile-btn min-h-[44px] px-5 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold transition-transform duration-150"
        >
          {dodges < 3 ? 'Lanjutkan' : 'Akhirnya Diam! Klik'}
        </button>
      </div>
    </div>
  );
}
