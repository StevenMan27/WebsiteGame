import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { drawRoundedRect, renderAndExportPng } from '../../engine/exportCanvasPng';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { DownloadIcon, ResetIcon } from '../../app/components/Icons';
import {
  CHECKLIST_CATEGORIES,
  CHECKLIST_ITEMS,
  CHECKLIST_STORAGE_KEY,
  getChecklistTitle,
  validateCheckedIds,
  type ChecklistCategoryId,
} from './data';

type StatusFilter = 'all' | 'done' | 'todo';

export default function LifeChecklistGame() {
  const sound = useSound();
  const [checkedIds, setCheckedIds] = useStorageState<string[]>(
    CHECKLIST_STORAGE_KEY,
    [],
    validateCheckedIds
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<ChecklistCategoryId | 'all'>('all');
  const [confirmReset, setConfirmReset] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const streakRef = useRef(0);
  const lastCheckAtRef = useRef(0);

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);
  const totalCount = CHECKLIST_ITEMS.length;
  const completedCount = checkedSet.size;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const rankTitle = getChecklistTitle(completedCount);

  const categoryCounts = useMemo(() => {
    const map = new Map<ChecklistCategoryId, { done: number; total: number }>();
    for (const cat of CHECKLIST_CATEGORIES) {
      map.set(cat.id, { done: 0, total: 0 });
    }
    for (const item of CHECKLIST_ITEMS) {
      const slot = map.get(item.category);
      if (!slot) continue;
      slot.total += 1;
      if (checkedSet.has(item.id)) slot.done += 1;
    }
    return map;
  }, [checkedSet]);

  const visibleItems = useMemo(() => {
    return CHECKLIST_ITEMS.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      const done = checkedSet.has(item.id);
      if (statusFilter === 'done' && !done) return false;
      if (statusFilter === 'todo' && done) return false;
      return true;
    });
  }, [categoryFilter, statusFilter, checkedSet]);

  const handleToggleItem = (id: string): void => {
    setConfirmReset(false);
    setCheckedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      if (!exists) {
        const now = performance.now();
        streakRef.current = now - lastCheckAtRef.current < 3000 ? Math.min(12, streakRef.current + 1) : 0;
        lastCheckAtRef.current = now;
        if (next.length === totalCount) {
          sound.milestone();
        } else {
          sound.combo(streakRef.current, 420);
        }
      } else {
        sound.click();
      }
      updateBestScore('life-checklist', next.length, { mode: 'higher', label: `${next.length}/${totalCount}` });
      return next;
    });
  };

  const handleReset = (): void => {
    if (!confirmReset) {
      setConfirmReset(true);
      sound.click();
      return;
    }
    setCheckedIds([]);
    setConfirmReset(false);
    sound.error();
  };

  const handleExportPng = async (): Promise<void> => {
    setExportStatus('Menyiapkan gambar...');
    const ok = await renderAndExportPng(960, 600, `life-checklist-${completedCount}-66`, (ctx, w, h) => {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, w, h);

      drawRoundedRect(ctx, 48, 44, w - 96, h - 88, 18);
      ctx.fillStyle = '#0F172A';
      ctx.fill();

      drawRoundedRect(ctx, 40, 36, w - 96, h - 88, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0F172A';
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '700 34px "Space Grotesk", sans-serif';
      ctx.fillText('Life Checklist 66 Pencapaian', 84, 108);

      ctx.fillStyle = '#2563EB';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText(`${completedCount} / ${totalCount} (${percent}%) — ${rankTitle}`, 84, 148);

      // Overall progress track
      drawRoundedRect(ctx, 84, 174, w - 184, 24, 8);
      ctx.fillStyle = '#E2E8F0';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#0F172A';
      ctx.stroke();
      if (completedCount > 0) {
        const fillW = Math.max(16, ((w - 190) * completedCount) / totalCount);
        drawRoundedRect(ctx, 87, 177, fillW, 18, 6);
        ctx.fillStyle = '#15803D';
        ctx.fill();
      }

      // 6 category breakdown bars
      CHECKLIST_CATEGORIES.forEach((cat, idx) => {
        const y = 236 + idx * 50;
        const stats = categoryCounts.get(cat.id) ?? { done: 0, total: 11 };
        ctx.fillStyle = '#0F172A';
        ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(cat.label, 84, y + 18);

        const barX = 290;
        const barW = w - barX - 190;
        drawRoundedRect(ctx, barX, y, barW, 22, 6);
        ctx.fillStyle = '#F1F5F9';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0F172A';
        ctx.stroke();
        if (stats.done > 0) {
          drawRoundedRect(ctx, barX + 2, y + 2, Math.max(10, ((barW - 4) * stats.done) / stats.total), 18, 4);
          ctx.fillStyle = cat.color;
          ctx.fill();
        }

        ctx.fillStyle = '#475569';
        ctx.font = '700 16px "JetBrains Mono", monospace';
        ctx.fillText(`${stats.done}/${stats.total}`, barX + barW + 20, y + 17);
      });

      ctx.fillStyle = '#64748B';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(`WebsiteGame Playground • ${new Date().toLocaleDateString('id-ID')}`, 84, h - 76);
    });
    setExportStatus(ok ? 'Kartu PNG berhasil diunduh.' : 'Gagal membuat gambar PNG.');
    sound.success();
    window.setTimeout(() => setExportStatus(null), 2600);
  };

  return (
    <div className="space-y-5">
      <div className="sticky top-[68px] z-20 rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[var(--text-secondary)]">Gelar Saat Ini</p>
            <h2 className="text-xl font-bold leading-tight">{rankTitle}</h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-2xl font-bold tabular-nums text-[var(--accent)]">
              {completedCount}/{totalCount}
            </span>
            <span className="px-2.5 py-1 text-xs font-mono font-bold rounded-[var(--radius-badge)] border-2 border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] tabular-nums">
              {percent}%
            </span>
          </div>
        </div>

        <div className="h-3.5 w-full rounded-[6px] border-2 border-[var(--border-strong)] bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full origin-left bg-[var(--status-success)] transition-transform duration-200"
            style={{ transform: `scaleX(${completedCount / totalCount})` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div role="group" aria-label="Filter status checklist" className="inline-flex gap-1.5">
            {(
              [
                ['all', 'Semua'],
                ['done', 'Sudah'],
                ['todo', 'Belum'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={statusFilter === key}
                onClick={() => setStatusFilter(key)}
                className={`tactile-btn-flat min-h-[38px] px-3 text-xs font-bold ${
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
              onClick={() => void handleExportPng()}
              className="tactile-btn inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-bold bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              <DownloadIcon className="w-4 h-4" />
              <span>Export Kartu PNG</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className={`tactile-btn-flat inline-flex items-center gap-1.5 min-h-[40px] px-3 text-xs font-bold ${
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
          <p role="status" className="text-xs font-semibold text-[var(--status-success)]">
            {exportStatus}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          aria-pressed={categoryFilter === 'all'}
          onClick={() => setCategoryFilter('all')}
          className={`tactile-btn-flat min-h-[40px] px-3.5 text-xs font-bold whitespace-nowrap shrink-0 ${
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
              onClick={() => setCategoryFilter(cat.id)}
              className={`tactile-btn-flat min-h-[40px] px-3 text-xs font-bold whitespace-nowrap shrink-0 ${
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

      {visibleItems.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-secondary)]">
          Tidak ada item pada filter ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleItems.map((item) => {
            const done = checkedSet.has(item.id);
            const cat = CHECKLIST_CATEGORIES.find((c) => c.id === item.category);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={done}
                onClick={() => handleToggleItem(item.id)}
                className={`tactile-btn-flat text-left p-3.5 flex items-start gap-3 min-h-[64px] ${
                  done
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                <span
                  className={`mt-0.5 w-6 h-6 shrink-0 rounded-[6px] border-2 flex items-center justify-center ${
                    done
                      ? 'bg-[var(--status-success)] border-[#0F172A] text-[#FFFFFF]'
                      : 'bg-[var(--bg-subtle)] border-[var(--border-strong)]'
                  }`}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <motion.path
                      d="M20 6 9 17l-5-5"
                      initial={false}
                      animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
                      transition={{ duration: 0.2 }}
                    />
                  </svg>
                </span>
                <span className="min-w-0 space-y-1">
                  <span className="block text-sm font-semibold leading-snug">{item.title}</span>
                  <span className="block text-[11px] font-mono font-semibold text-[var(--text-secondary)]">
                    {cat?.label}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
