import { motion } from 'framer-motion';
import { EASE_OUT_EXPO, resolveTransition, SPRING_BOUNCY } from '../../engine/motionPresets';
import { buildBellCurveSvg, HUMAN_MEAN_MS, type ReflexSummary } from './logic';

interface ReflexSummaryPanelProps {
  summary: ReflexSummary;
  curve: ReturnType<typeof buildBellCurveSvg>;
  reducedMotion: boolean;
  onRestart: () => void;
}

export default function ReflexSummaryPanel({
  summary,
  curve,
  reducedMotion,
  onRestart,
}: ReflexSummaryPanelProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={resolveTransition(SPRING_BOUNCY, reducedMotion)}
      className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-5 space-y-4"
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
          <p className="text-[11px] text-[var(--text-secondary)]">Rata-rata</p>
          <p className="font-mono text-lg font-bold tabular-nums">{summary.averageMs} ms</p>
        </div>
        <div className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
          <p className="text-[11px] text-[var(--text-secondary)]">Tercepat</p>
          <p className="font-mono text-lg font-bold text-[var(--status-success)] tabular-nums">{summary.fastestMs} ms</p>
        </div>
        <div className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
          <p className="text-[11px] text-[var(--text-secondary)]">Lebih Cepat Dari</p>
          <p className="font-mono text-lg font-bold text-[var(--accent)] tabular-nums">{summary.fasterThanPercent}%</p>
        </div>
        <div className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5">
          <p className="text-[11px] text-[var(--text-secondary)]">False Start</p>
          <p className="font-mono text-lg font-bold tabular-nums">{summary.falseStarts}</p>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-bold">Distribusi Reaksi Manusia (mean {HUMAN_MEAN_MS} ms)</h3>
        <svg
          viewBox="0 0 520 200"
          className="w-full h-auto rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)]"
          role="img"
          aria-label={`Posisi ${summary.averageMs} ms pada kurva distribusi reaksi manusia`}
        >
          <path d={curve.areaPath} fill="var(--accent-soft)" opacity="0.9" />
          <motion.path
            d={curve.curvePath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={3}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={resolveTransition({ duration: 0.7, ease: EASE_OUT_EXPO }, reducedMotion)}
          />
          <line
            x1={curve.mapX(HUMAN_MEAN_MS)}
            y1={24}
            x2={curve.mapX(HUMAN_MEAN_MS)}
            y2={174}
            stroke="var(--text-secondary)"
            strokeWidth={1.5}
            strokeDasharray="4 4"
          />
          <line
            x1={curve.mapX(summary.averageMs)}
            y1={22}
            x2={curve.mapX(summary.averageMs)}
            y2={174}
            stroke="#DC2626"
            strokeWidth={3}
          />
          <text
            x={curve.mapX(summary.averageMs)}
            y={16}
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize={12}
            fontWeight={700}
            fill="#DC2626"
          >
            Anda {summary.averageMs}ms
          </text>
          {[150, 200, 250, 300, 350].map((tick) => (
            <text
              key={tick}
              x={curve.mapX(tick)}
              y={191}
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
              fontSize={11}
              fill="var(--text-secondary)"
            >
              {tick}
            </text>
          ))}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 font-mono text-xs tabular-nums">
          {summary.rounds.map((ms, i) => (
            <span
              key={i}
              className="px-2 py-1 rounded-[var(--radius-badge)] border border-[var(--border-strong)] bg-[var(--bg-subtle)]"
            >
              R{i + 1}: {ms}ms
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={onRestart}
          className="tactile-btn min-h-[44px] min-w-[44px] touch-manipulation px-5 text-sm font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
        >
          Main 5 Ronde Lagi
        </button>
      </div>
    </motion.section>
  );
}
