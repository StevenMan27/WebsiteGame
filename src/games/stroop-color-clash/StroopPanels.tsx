import { CheckIcon, CloseIcon } from '../../app/components/Icons';
import {
  SURVIVAL_LIVES,
  UNLOCK_SIX_COLORS_SCORE,
  type ColorOption,
  type StroopMode,
} from './logic';

const BTN_TRANSITION =
  'transition-[transform,box-shadow,background-color,border-color] duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none';
const MIN_TARGET = 'min-h-[44px] min-w-[44px] touch-manipulation';

const MODE_OPTIONS: readonly { id: StroopMode; label: string }[] = [
  { id: 'sprint', label: 'Sprint 45s' },
  { id: 'survival', label: 'Survival 3 Nyawa' },
];

export interface StroopStatsBarProps {
  mode: StroopMode;
  score: number;
  combo: number;
  multiplier: number;
  timeLeft: number;
  lives: number;
  colorCount: number;
}

export function StroopStatsBar({
  mode,
  score,
  combo,
  multiplier,
  timeLeft,
  lives,
  colorCount,
}: StroopStatsBarProps) {
  const danger = (mode === 'sprint' && timeLeft <= 10) || (mode === 'survival' && lives <= 1);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] px-4 py-3 font-mono tabular-nums">
      <div>
        <span className="block text-[11px] font-sans font-semibold text-[var(--text-secondary)]">Skor</span>
        <span className="text-xl font-bold text-[var(--accent)]">{score}</span>
      </div>
      <div>
        <span className="block text-[11px] font-sans font-semibold text-[var(--text-secondary)]">Kombo</span>
        <span className="text-xl font-bold text-[var(--status-warning)]">
          {combo} <span className="text-xs">(x{multiplier})</span>
        </span>
      </div>
      <div>
        <span className="block text-[11px] font-sans font-semibold text-[var(--text-secondary)]">
          {mode === 'sprint' ? 'Waktu' : 'Nyawa'}
        </span>
        <span
          className={`text-xl font-bold ${
            danger ? 'text-[var(--status-danger)]' : 'text-[var(--text-primary)]'
          }`}
        >
          {mode === 'sprint' ? `${timeLeft.toFixed(1)}s` : `${lives}/${SURVIVAL_LIVES}`}
        </span>
      </div>
      <div>
        <span className="block text-[11px] font-sans font-semibold text-[var(--text-secondary)]">Palet</span>
        <span className="text-base font-bold">{colorCount} warna</span>
      </div>
    </div>
  );
}

export interface StroopModeToggleProps {
  mode: StroopMode;
  disabled: boolean;
  onSelect: (next: StroopMode) => void;
  currentBest: number;
}

export function StroopModeToggle({
  mode,
  disabled,
  onSelect,
  currentBest,
}: StroopModeToggleProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div role="group" aria-label="Mode Stroop" className="inline-flex flex-wrap gap-2">
        {MODE_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            disabled={disabled}
            aria-pressed={mode === option.id}
            onClick={() => onSelect(option.id)}
            className={`tactile-btn-flat ${MIN_TARGET} ${BTN_TRANSITION} inline-flex items-center justify-center px-3.5 text-xs sm:text-sm font-bold ${
              mode === option.id
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <span className="font-mono text-xs sm:text-sm font-bold text-[var(--text-secondary)] tabular-nums">
        Best {mode}: <span className="text-[var(--status-success)]">{currentBest}</span>
      </span>
    </div>
  );
}

export interface StroopIdlePanelProps {
  mode: StroopMode;
  onStart: () => void;
}

export function StroopIdlePanel({ mode, onStart }: StroopIdlePanelProps) {
  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-8 text-center space-y-4">
      <h2 className="text-2xl font-bold">Pilih Warna Tinta, Bukan Kata!</h2>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
        Dimulai dengan 4 warna, naik menjadi 6 warna setelah {UNLOCK_SIX_COLORS_SCORE} jawaban
        benar. Gunakan klik atau tombol angka 1-6 di keyboard.
      </p>
      <button
        type="button"
        onClick={onStart}
        className={`tactile-btn ${MIN_TARGET} ${BTN_TRANSITION} inline-flex items-center justify-center px-7 py-3 text-base font-bold bg-[var(--accent)] text-[var(--accent-ink)]`}
      >
        Mulai {mode === 'sprint' ? 'Sprint 45s' : 'Survival'}
      </button>
    </div>
  );
}

export interface StroopAnswerGridProps {
  options: readonly ColorOption[];
  onAnswer: (colorId: string) => void;
}

export function StroopAnswerGrid({ options, onAnswer }: StroopAnswerGridProps) {
  return (
    <div
      className={`grid gap-3 ${
        options.length > 4 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'
      }`}
    >
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onAnswer(opt.id)}
          style={{ backgroundColor: opt.hex, color: opt.inkOnBg }}
          className={`tactile-btn ${MIN_TARGET} ${BTN_TRANSITION} px-4 py-3 text-base font-bold flex items-center justify-between gap-2`}
        >
          <span>{opt.label}</span>
          <kbd className="hidden sm:inline-block font-mono text-xs px-1.5 py-0.5 rounded bg-black/20">
            {opt.key}
          </kbd>
        </button>
      ))}
    </div>
  );
}

export interface StroopFeedback {
  tone: 'correct' | 'wrong';
  label: string;
  detail: string;
}

export function StroopFeedbackBadge({ feedback }: { feedback: StroopFeedback }) {
  const correct = feedback.tone === 'correct';
  return (
    <div
      aria-hidden="true"
      className={`mx-auto flex w-fit items-center gap-2 rounded-[var(--radius-control)] border bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold ${
        correct
          ? 'border-[var(--status-success)] text-[var(--status-success)]'
          : 'border-[var(--status-danger)] text-[var(--status-danger)]'
      }`}
    >
      {correct ? <CheckIcon className="h-4 w-4" /> : <CloseIcon className="h-4 w-4" />}
      <span>{feedback.label}</span>
      <span className="font-mono tabular-nums">{feedback.detail}</span>
    </div>
  );
}

export interface StroopEndedPanelProps {
  mode: StroopMode;
  score: number;
  accuracy: number;
  avgMs: number;
  maxCombo: number;
  isNewBest: boolean;
  onRestart: () => void;
}

export function StroopEndedPanel({
  mode,
  score,
  accuracy,
  avgMs,
  maxCombo,
  isNewBest,
  onRestart,
}: StroopEndedPanelProps) {
  const stats: readonly { label: string; value: string; tone: string }[] = [
    { label: 'Skor', value: String(score), tone: 'text-[var(--accent)]' },
    { label: 'Akurasi', value: `${accuracy}%`, tone: 'text-[var(--status-success)]' },
    { label: 'Rata-rata', value: `${avgMs} ms`, tone: 'text-[var(--text-primary)]' },
    { label: 'Max Kombo', value: String(maxCombo), tone: 'text-[var(--status-warning)]' },
  ];
  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-6 text-center space-y-4">
      <div className="flex items-center justify-center gap-2">
        <h2 className="text-2xl font-bold">Sesi Selesai!</h2>
        {isNewBest && (
          <span className="px-2 py-0.5 rounded-[var(--radius-badge)] border border-[#0F172A] bg-[#F59E0B] text-[#0F172A] font-mono text-xs font-bold">
            NEW BEST!
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5"
          >
            <p className="text-[11px] font-sans text-[var(--text-secondary)]">{stat.label}</p>
            <p className={`text-lg font-bold ${stat.tone}`}>{stat.value}</p>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onRestart}
        className={`tactile-btn ${MIN_TARGET} ${BTN_TRANSITION} inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]`}
      >
        Main Lagi
      </button>
      <p className="text-xs text-[var(--text-secondary)]">
        Mode {mode === 'sprint' ? 'Sprint 45s' : 'Survival 3 Nyawa'}
      </p>
    </div>
  );
}
