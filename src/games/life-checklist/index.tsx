import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { drawRoundedRect, renderAndExportPng } from '../../engine/exportCanvasPng';
import { sanitizeUserText } from '../../engine/security';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import {
  CHECKLIST_CATEGORIES,
  CHECKLIST_ITEMS,
  CHECKLIST_STORAGE_KEY,
  getChecklistTitle,
  validateCheckedIds,
  type ChecklistCategoryId,
} from './data';
import {
  ChecklistCategoryTabs,
  ChecklistHeader,
  ChecklistItemCard,
  type CategoryStat,
  type StatusFilter,
} from './ChecklistPanels';

export default function LifeChecklistGame() {
  const { reducedMotion } = useAppContext();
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
  const exportTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (exportTimerRef.current !== null) {
        window.clearTimeout(exportTimerRef.current);
      }
    };
  }, []);

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);
  const categoryLabelById = useMemo(() => {
    const map = new Map<ChecklistCategoryId, string>();
    for (const cat of CHECKLIST_CATEGORIES) map.set(cat.id, cat.label);
    return map;
  }, []);
  const totalCount = CHECKLIST_ITEMS.length;
  const completedCount = checkedSet.size;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const rankTitle = getChecklistTitle(completedCount);

  const categoryCounts = useMemo(() => {
    const map = new Map<ChecklistCategoryId, CategoryStat>();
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

  const handleToggleItem = (rawId: string): void => {
    const id = sanitizeUserText(rawId, 60);
    if (!id) return;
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
      ctx.fillText(`${completedCount} / ${totalCount} (${percent}%) - ${rankTitle}`, 84, 148);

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
      ctx.fillText(`WebsiteGame Playground - ${new Date().toLocaleDateString('id-ID')}`, 84, h - 76);
    });
    setExportStatus(ok ? 'Kartu PNG berhasil diunduh.' : 'Gagal membuat gambar PNG.');
    sound.success();
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
    }
    exportTimerRef.current = window.setTimeout(() => {
      exportTimerRef.current = null;
      setExportStatus(null);
    }, 2600);
  };

  return (
    <div className="space-y-5">
      <ChecklistHeader
        rankTitle={rankTitle}
        completedCount={completedCount}
        totalCount={totalCount}
        percent={percent}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        confirmReset={confirmReset}
        onReset={handleReset}
        onExport={() => void handleExportPng()}
        exportStatus={exportStatus}
      />

      <ChecklistCategoryTabs
        categoryFilter={categoryFilter}
        onSelect={setCategoryFilter}
        categoryCounts={categoryCounts}
        completedCount={completedCount}
        totalCount={totalCount}
      />

      {visibleItems.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-secondary)]">
          Tidak ada item pada filter ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleItems.map((item) => (
            <ChecklistItemCard
              key={item.id}
              item={item}
              done={checkedSet.has(item.id)}
              categoryLabel={categoryLabelById.get(item.category)}
              reducedMotion={reducedMotion}
              onToggle={handleToggleItem}
            />
          ))}
        </div>
      )}
    </div>
  );
}
