import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../app/components/AppContext';
import { ResetIcon, TrophyIcon } from '../../app/components/Icons';
import { SPRING_SNAPPY, resolveTransition } from '../../engine/motionPresets';
import { useSound } from '../../engine/useSound';
import { readBestScore, updateBestScore } from '../../engine/useStorage';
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
  getDirectionPoint,
  getHeatColor,
} from './logic';

const SLUG = 'peripheral-vision-radar';
const SIZE = 360;
const CENTER = SIZE / 2;
const STIMULUS_RADIUS = SIZE * 0.42;

function SymbolGlyph({ kind, x, y, r, color }: { kind: SymbolKind; x: number; y: number; r: number; color: string }) {
  if (kind === 'circle') return <circle cx={x} cy={y} r={r} fill={color} stroke="#0F172A" strokeWidth={2} />;
  if (kind === 'square') return <rect x={x - r} y={y - r} width={r * 2} height={r * 2} rx={3} fill={color} stroke="#0F172A" strokeWidth={2} />;
  if (kind === 'triangle') {
    const pts = `${x},${y - r * 1.1} ${x + r * 1.05},${y + r * 0.85} ${x - r * 1.05},${y + r * 0.85}`;
    return <polygon points={pts} fill={color} stroke="#0F172A" strokeWidth={2} strokeLinejoin="round" />;
  }
  const starPts = Array.from({ length: 10 }, (_, idx) => {
    const rad = idx % 2 === 0 ? r * 1.15 : r * 0.5;
    const angle = (-90 + idx * 36) * (Math.PI / 180);
    return `${x + Math.cos(angle) * rad},${y + Math.sin(angle) * rad}`;
  }).join(' ');
  return <polygon points={starPts} fill={color} stroke="#0F172A" strokeWidth={1.8} strokeLinejoin="round" />;
}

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
  const activeDef = stimulus ? SYMBOLS.find((s) => s.kind === stimulus.symbol) : null;
  const activePos = stimulus ? getDirectionPoint(stimulus.dirId, STIMULUS_RADIUS, CENTER, CENTER) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[4px_4px_0px_var(--shadow)]">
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
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[var(--border)] bg-[var(--accent)] px-4 py-1.5 text-sm font-bold text-[var(--accent-ink)] shadow-[3px_3px_0px_var(--shadow)] hover:bg-[var(--accent-hover)]">
          <ResetIcon className="h-4 w-4" />
          {phase === 'idle' ? 'Mulai Tes' : 'Ulangi'}
        </button>
      </div>

      {phase === 'idle' && (
        <div className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[4px_4px_0px_var(--shadow)] sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Radar Penglihatan Periferal</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[var(--muted)]">
            Tatap tanda <strong>+</strong> di tengah radar. Selama 15 ronde, sebuah simbol akan berkedip
            selama <strong className="font-mono">220ms</strong> di salah satu dari 8 arah tepi.
          </p>
          <button type="button" onClick={startGame}
            className="mt-5 inline-flex min-h-[48px] cursor-pointer items-center rounded-xl border-2 border-[var(--border)] bg-[var(--accent)] px-7 py-3 font-display text-base font-bold text-[var(--accent-ink)] shadow-[4px_4px_0px_var(--shadow)] hover:bg-[var(--accent-hover)]">
            Mulai 15 Ronde
          </button>
        </div>
      )}

      {phase !== 'idle' && phase !== 'summary' && (
        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <div className="flex flex-col items-center rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 shadow-[4px_4px_0px_var(--shadow)]">
            <p className="mb-2 text-xs font-semibold text-[var(--muted)]">
              {phase === 'focusing' && 'Tatap tanda + di tengah...'}
              {phase === 'flash' && 'Tangkap kilatan di tepi!'}
              {phase === 'answer' && 'Pilih Arah & Simbol yang tadi muncul.'}
              {phase === 'feedback' && (pickedDir === stimulus?.dirId && pickedSym === stimulus?.symbol ? 'Tepat keduanya!' : 'Meleset — perhatikan titik asli.')}
            </p>
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[360px] rounded-full border-2 border-[var(--border)] bg-[#0B1120] shadow-[4px_4px_0px_var(--shadow)]" role="img" aria-label="Layar radar penglihatan periferal">
              <circle cx={CENTER} cy={CENTER} r={158} fill="none" stroke="#1E293B" strokeWidth={2} />
              <circle cx={CENTER} cy={CENTER} r={112} fill="none" stroke="#1E293B" strokeWidth={1.5} />
              <circle cx={CENTER} cy={CENTER} r={66} fill="none" stroke="#1E293B" strokeWidth={1.5} />
              {DIRECTIONS.map((d) => {
                const pt = getDirectionPoint(d.id, 158, CENTER, CENTER);
                return <line key={d.id} x1={CENTER} y1={CENTER} x2={pt.x} y2={pt.y} stroke="#1E293B" strokeWidth={1.2} />;
              })}
              {!reducedMotion && (
                <motion.g
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 4.5, ease: 'linear' }}
                  style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
                >
                  <path d={`M ${CENTER} ${CENTER} L ${CENTER} ${CENTER - 158} A 158 158 0 0 1 ${CENTER + 112} ${CENTER - 112} Z`} fill="#2563EB" opacity={0.14} />
                </motion.g>
              )}
              <path d={`M ${CENTER - 12} ${CENTER} H ${CENTER + 12} M ${CENTER} ${CENTER - 12} V ${CENTER + 12}`} stroke="#F8FAFC" strokeWidth={3.5} strokeLinecap="round" />
              {(phase === 'flash' || phase === 'feedback') && activePos && activeDef && (
                <SymbolGlyph kind={activeDef.kind} x={activePos.x} y={activePos.y} r={15} color={activeDef.color} />
              )}
            </svg>
          </div>

          <div className="space-y-4 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 shadow-[4px_4px_0px_var(--shadow)]">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">1. Pilih Arah</h3>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {DIRECTIONS.map((d) => (
                  <button key={d.id} type="button" disabled={phase !== 'answer'} onClick={() => handleDirSelect(d.id)}
                    className={`min-h-[42px] cursor-pointer rounded-lg border-2 font-mono text-xs font-bold transition-colors disabled:opacity-50 ${
                      pickedDir === d.id
                        ? 'border-[var(--border)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--surface)]'
                    }`}>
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
                    className={`flex min-h-[46px] cursor-pointer items-center gap-2 rounded-lg border-2 px-2.5 text-xs font-bold transition-colors disabled:opacity-50 ${
                      pickedSym === s.kind
                        ? 'border-[var(--border)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--surface)]'
                    }`}>
                    <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" aria-hidden="true">
                      <SymbolGlyph kind={s.kind} x={14} y={14} r={9} color={s.color} />
                    </svg>
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {phase === 'summary' && (
        <motion.div initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring}
          className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-6 shadow-[4px_4px_0px_var(--shadow)]">
          <div className="grid items-center gap-6 md:grid-cols-2">
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--ink)]">
                <TrophyIcon className="h-5 w-5 text-[var(--accent)]" />
                {isNewBest ? 'Rekor Akurasi Baru!' : 'Hasil Radar Periferal'}
              </div>
              <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-[var(--accent)]">{summary.combinedPct}%</p>
              <p className="mt-1 text-xs text-[var(--muted)]">Akurasi gabungan (arah + simbol tepat bersamaan)</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border-2 border-[var(--border)] bg-[var(--bg)] p-3">
                  <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Akurasi Arah</span>
                  <span className="font-mono text-xl font-bold tabular-nums">{summary.dirPct}%</span>
                </div>
                <div className="rounded-lg border-2 border-[var(--border)] bg-[var(--bg)] p-3">
                  <span className="block text-[11px] font-semibold uppercase text-[var(--muted)]">Akurasi Simbol</span>
                  <span className="font-mono text-xl font-bold tabular-nums">{summary.symPct}%</span>
                </div>
              </div>
              <button type="button" onClick={startGame}
                className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border-2 border-[var(--border)] bg-[var(--accent)] px-6 py-2.5 text-sm font-bold text-[var(--accent-ink)] shadow-[4px_4px_0px_var(--shadow)] hover:bg-[var(--accent-hover)]">
                <ResetIcon className="h-4 w-4" />
                Tes Ulang
              </button>
            </div>
            <div className="flex flex-col items-center">
              <span className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Heatmap 8 Arah</span>
              <svg viewBox="0 0 240 240" className="w-full max-w-[230px] rounded-full border-2 border-[var(--border)] bg-[#0B1120]">
                <circle cx={120} cy={120} r={96} fill="none" stroke="#1E293B" strokeWidth={2} />
                <circle cx={120} cy={120} r={54} fill="none" stroke="#1E293B" strokeWidth={1.5} />
                {summary.perDir.map((entry) => {
                  const pt = getDirectionPoint(entry.dirId, 76, 120, 120);
                  return (
                    <g key={entry.dirId}>
                      <circle cx={pt.x} cy={pt.y} r={20} fill={getHeatColor(entry.ratio)} stroke="#0F172A" strokeWidth={2} />
                      <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontFamily="monospace" fontSize={11} fontWeight={700} fill="#0F172A">
                        {entry.code}
                      </text>
                    </g>
                  );
                })}
                <path d="M114 120H126M120 114V126" stroke="#F8FAFC" strokeWidth={2.5} strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
