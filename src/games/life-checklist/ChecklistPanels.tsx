import { motion } from 'framer-motion';
import { DownloadIcon, ResetIcon } from '../../app/components/Icons';
import { resolveTransition, TRANSITION_FAST } from '../../engine/motionPresets';
import {
  CHECKLIST_CATEGORIES,
  type ChecklistCategoryId,
  type ChecklistItem,
} from './data';

export type StatusFilter = 'all' | 'done' | 'todo';

export interface CategoryStat {
  done: number;
  total: number;
}

const STATUS_OPTIONS: readonly { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'done', label: 'Sudah' },
  { key: 'todo', label: 'Belum' },
];

interface ChecklistHeaderProps {
  rankTitle: string;
  completedCount: number;
  totalCount: number;
  percent: number;
  statusFilter: StatusFilter;
  onStatusFilterChange: (next: StatusFilter) => void;
  confirmReset: boolean;
  onReset: () => void;
  onExport: () => void;
  exportStatus: string | null;
}

export function ChecklistHeader({
  rankTitle,
  completedCount,
  totalCount,
  percent,
  statusFilter,
  onStatusFilterChange,
  confirmReset,
  onReset,
  onExport,
  exportStatus,
}: ChecklistHeaderProps) {
  return (
    <div className="sticky top-[68px] z-20 rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[var(--text-secondary)]">Gelar Saat Ini</p>
          <h2 className="text-xl font-bold leading-tight">{rankTitle}</h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-2xl font-bold tabular-nums text-[var(--accent)]">
            {completedCount}/{totalCount}
          </span>
          <span className="px-2.5 py-1 text-xs font-mono font-bold rounded-[var(--radius-badge)] border border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] tabular-nums">
            {percent}%
          </span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label="Kemajuan checklist hidup"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${completedCount} dari ${totalCount} pencapaian (${percent}%)`}
        className="h-3.5 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] overflow-hidden"
      >
        <div
          className="h-full origin-left bg-[var(--status-success)] transition-transform duration-200 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
          style={{ transform: `scaleX(${totalCount > 0 ? completedCount / totalCount : 0})` }}
        />
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {completedCount} dari {totalCount} pencapaian selesai ({percent}%). Gelar: {rankTitle}.
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div role="group" aria-label="Filter status checklist" className="inline-flex gap-1.5">
          {STATUS_OPTIONS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-pressed={statusFilter === key}
              onClick={() => onStatusFilterChange(key)}
              className={`tactile-btn-flat min-h-[44px] touch-manipulation px-3 text-xs font-bold ${
                statusFilter === key
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExport}
            className="tactile-btn inline-flex items-center gap-1.5 min-h-[44px] touch-manipulation px-3.5 text-xs font-bold bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            <DownloadIcon className="w-4 h-4" />
            <span>Export Kartu PNG</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className={`tactile-btn-flat inline-flex items-center gap-1.5 min-h-[44px] touch-manipulation px-3 text-xs font-bold ${
              confirmReset
                ? 'bg-[var(--status-danger)] text-[#FFFFFF]'
                : 'bg-[var(--bg-subtle)] text-[var(--status-danger)] border-[var(--status-danger)]'
            }`}
          >
            <ResetIcon className="w-4 h-4" />
            <span>{confirmReset ? 'Konfirmasi Reset' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {exportStatus && (
        <p role="status" aria-live="polite" className="text-xs font-semibold text-[var(--status-success)]">
          {exportStatus}
        </p>
      )}
    </div>
  );
}

interface ChecklistCategoryTabsProps {
  categoryFilter: ChecklistCategoryId | 'all';
  onSelect: (next: ChecklistCategoryId | 'all') => void;
  categoryCounts: ReadonlyMap<ChecklistCategoryId, CategoryStat>;
  completedCount: number;
  totalCount: number;
}

export function ChecklistCategoryTabs({
  categoryFilter,
  onSelect,
  categoryCounts,
  completedCount,
  totalCount,
}: ChecklistCategoryTabsProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
      <button
        type="button"
        aria-pressed={categoryFilter === 'all'}
        onClick={() => onSelect('all')}
        className={`tactile-btn-flat min-h-[44px] touch-manipulation px-3.5 text-xs font-bold whitespace-nowrap shrink-0 ${
          categoryFilter === 'all'
            ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
            : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
        }`}
      >
        Semua Kategori ({completedCount}/{totalCount})
      </button>
      {CHECKLIST_CATEGORIES.map((cat) => {
        const stats = categoryCounts.get(cat.id) ?? { done: 0, total: 11 };
        const active = categoryFilter === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(cat.id)}
            className={`tactile-btn-flat min-h-[44px] touch-manipulation px-3 text-xs font-bold whitespace-nowrap shrink-0 ${
              active
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] border-[var(--accent)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            {cat.label} ({stats.done}/{stats.total})
          </button>
        );
      })}
    </div>
  );
}

interface ChecklistItemCardProps {
  item: ChecklistItem;
  done: boolean;
  categoryLabel: string | undefined;
  reducedMotion: boolean;
  onToggle: (id: string) => void;
}

export function ChecklistItemCard({
  item,
  done,
  categoryLabel,
  reducedMotion,
  onToggle,
}: ChecklistItemCardProps) {
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => onToggle(item.id)}
      className={`tactile-btn-flat text-left p-3.5 flex items-start gap-3 min-h-[64px] touch-manipulation ${
        done
          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]'
          : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`mt-0.5 w-6 h-6 shrink-0 rounded-[6px] border flex items-center justify-center ${
          done
            ? 'bg-[var(--status-success)] border-[#0F172A] text-[#FFFFFF]'
            : 'bg-[var(--bg-subtle)] border-[var(--border-strong)]'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <motion.path
            d="M20 6 9 17l-5-5"
            initial={false}
            animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
            transition={resolveTransition(TRANSITION_FAST, reducedMotion)}
          />
        </svg>
      </span>
      <span className="min-w-0 space-y-1">
        <span className="block text-sm font-semibold leading-snug">{item.title}</span>
        <span className="block text-[11px] font-mono font-semibold text-[var(--text-secondary)]">
          {categoryLabel}
        </span>
      </span>
    </button>
  );
}
