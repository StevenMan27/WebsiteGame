import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../app/components/AppContext';
import { DownloadIcon, TrashIcon } from '../../app/components/Icons';
import { renderAndExportPng } from '../../engine/exportCanvasPng';
import { clampFinite, sanitizeUserText } from '../../engine/security';
import { useSound } from '../../engine/useSound';
import { updateBestScore, useStorageState } from '../../engine/useStorage';
import { WeeksGridCanvas } from './WeeksGridCanvas';
import {
  CURRENT_WEEK_COLOR,
  DEFAULT_BIRTH_DATE,
  DEFAULT_TARGET_AGE,
  LIFE_PHASES,
  MAX_TARGET_AGE,
  MILESTONE_MAX_LEN,
  MIN_TARGET_AGE,
  WEEKS_PER_YEAR,
  type MilestonesMap,
  computeWeeksLived,
  formatWeekAge,
  formatWeekDate,
  getPhaseForWeek,
  parseBirthDate,
  validateMilestones,
} from './logic';

const SLUG = 'life-in-weeks';

function validateBirthStr(raw: unknown): string | null {
  if (typeof raw !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  return raw;
}

function validateAge(raw: unknown): number | null {
  return typeof raw === 'number' && Number.isFinite(raw) ? Math.round(clampFinite(raw, MIN_TARGET_AGE, MAX_TARGET_AGE, DEFAULT_TARGET_AGE)) : null;
}

export default function LifeInWeeks() {
  const { theme, reducedMotion } = useAppContext();
  const sound = useSound();
  const isDark = theme === 'dark';

  const [birthStr, setBirthStr] = useStorageState<string>('birth_life-in-weeks', DEFAULT_BIRTH_DATE, validateBirthStr);
  const [targetAge, setTargetAge] = useStorageState<number>('age_life-in-weeks', DEFAULT_TARGET_AGE, validateAge);
  const [milestones, setMilestones] = useStorageState<MilestonesMap>('milestones_life-in-weeks', {}, validateMilestones);
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const [noteInput, setNoteInput] = useState<string>('');
  const [exportStatus, setExportStatus] = useState<string>('');
  const [announcement, setAnnouncement] = useState<string>('');
  const exportTimerRef = useRef<number>(0);

  useEffect(() => () => {
    if (exportTimerRef.current !== 0) window.clearTimeout(exportTimerRef.current);
  }, []);

  const birthDate = useMemo(() => parseBirthDate(birthStr), [birthStr]);
  const totalWeeks = targetAge * WEEKS_PER_YEAR;
  const weeksLived = useMemo(() => {
    const lived = computeWeeksLived(birthDate);
    return Math.min(totalWeeks, Math.max(0, lived));
  }, [birthDate, totalWeeks]);

  const pct = totalWeeks > 0 ? Math.min(100, (weeksLived / totalWeeks) * 100) : 0;
  const remaining = Math.max(0, totalWeeks - weeksLived);

  const handleSelectWeek = useCallback(
    (weekIdx: number) => {
      sound.click();
      setSelectedWeek(weekIdx);
      setNoteInput(milestones[String(weekIdx)] ?? '');
      setAnnouncement(`Minggu ${weekIdx + 1} dipilih, usia ${formatWeekAge(weekIdx)}.`);
    },
    [milestones, sound],
  );

  const handleSaveMilestone = useCallback(() => {
    if (selectedWeek === null) return;
    const cleaned = sanitizeUserText(noteInput, MILESTONE_MAX_LEN);
    const key = String(selectedWeek);
    setMilestones((prev) => {
      const next = { ...prev };
      if (cleaned) next[key] = cleaned;
      else delete next[key];
      return next;
    });
    updateBestScore(SLUG, weeksLived, { mode: 'higher', label: `${weeksLived.toLocaleString('id-ID')} mgg` });
    sound.success();
    setAnnouncement(cleaned ? `Milestone minggu ${selectedWeek + 1} disimpan.` : `Milestone minggu ${selectedWeek + 1} dihapus.`);
    setSelectedWeek(null);
    setNoteInput('');
  }, [noteInput, selectedWeek, setMilestones, sound, weeksLived]);

  const handleDeleteMilestone = useCallback(
    (key: string) => {
      sound.click();
      setMilestones((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      if (selectedWeek !== null && String(selectedWeek) === key) {
        setSelectedWeek(null);
        setNoteInput('');
      }
    },
    [selectedWeek, setMilestones, sound],
  );

  const handleExportPng = useCallback(async () => {
    sound.click();
    const ok = await renderAndExportPng(900, 1220, `life-in-weeks-${targetAge}thn`, (ctx, w, h) => {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 34px "Space Grotesk", sans-serif';
      ctx.fillText('LIFE IN WEEKS', 48, 68);
      ctx.font = '600 16px "JetBrains Mono", monospace';
      ctx.fillStyle = '#2563EB';
      ctx.fillText(`${weeksLived.toLocaleString('id-ID')} / ${totalWeeks.toLocaleString('id-ID')} minggu (${pct.toFixed(1)}%)`, 48, 98);
      ctx.fillStyle = '#475569';
      ctx.fillText(`Lahir: ${birthStr} · Target: ${targetAge} tahun`, 48, 124);

      const padX = 52;
      const startY = 152;
      const step = (w - padX - 48) / WEEKS_PER_YEAR;
      const cell = Math.max(3, step - 2.2);
      const scaleY = Math.min(step, (h - startY - 64) / targetAge);
      for (let yr = 0; yr < targetAge; yr++) {
        const y = startY + yr * scaleY;
        const pColor = getPhaseForWeek(yr * WEEKS_PER_YEAR).color;
        if (yr % 10 === 0) {
          ctx.fillStyle = '#64748B';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.fillText(String(yr), 20, y + cell * 0.8);
        }
        for (let wk = 0; wk < WEEKS_PER_YEAR; wk++) {
          const idx = yr * WEEKS_PER_YEAR + wk;
          const x = padX + wk * step;
          ctx.fillStyle = idx === weeksLived ? CURRENT_WEEK_COLOR : idx < weeksLived ? pColor : '#E2E8F0';
          ctx.fillRect(x, y, cell, Math.max(2.5, scaleY - 2));
        }
      }
      ctx.fillStyle = '#64748B';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(`${Object.keys(milestones).length} milestone tersimpan`, 48, h - 28);
    });
    setExportStatus(ok ? 'Poster PNG berhasil diunduh.' : 'Gagal mengekspor PNG.');
    setAnnouncement(ok ? 'Poster PNG berhasil diunduh.' : 'Gagal mengekspor PNG.');
    if (exportTimerRef.current !== 0) window.clearTimeout(exportTimerRef.current);
    exportTimerRef.current = window.setTimeout(() => setExportStatus(''), 2600);
  }, [birthStr, milestones, pct, sound, targetAge, totalWeeks, weeksLived]);

  const milestoneEntries = useMemo(
    () =>
      Object.entries(milestones)
        .map(([k, v]) => ({ weekIdx: Number(k), key: k, note: v }))
        .sort((a, b) => a.weekIdx - b.weekIdx),
    [milestones],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-sm)]">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs font-bold text-[var(--muted)]">
            Tanggal Lahir
            <input type="date" value={birthStr} max={new Date().toISOString().slice(0, 10)} required
              onChange={(e) => setBirthStr(e.target.value)}
              className="mt-1 block min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--ink)]" />
          </label>
          <label className="text-xs font-bold text-[var(--muted)]">
            Target Usia: <span className="font-mono text-[var(--accent)]">{targetAge} thn</span>
            <input type="range" min={MIN_TARGET_AGE} max={MAX_TARGET_AGE} value={targetAge}
              onChange={(e) => setTargetAge(Math.round(clampFinite(Number(e.target.value), MIN_TARGET_AGE, MAX_TARGET_AGE, DEFAULT_TARGET_AGE)))}
              aria-label="Target usia dalam tahun"
              className="mt-1 block min-h-[44px] w-32 touch-manipulation accent-[var(--accent)]" />
          </label>
        </div>

        <button type="button" onClick={() => void handleExportPng()}
          className="inline-flex min-h-[44px] touch-manipulation cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[var(--shadow-md)]">
          <DownloadIcon className="h-4 w-4" />
          Export PNG
        </button>
      </div>

      <p role="status" aria-live="polite" className="sr-only">{announcement}</p>
      {exportStatus && <p role="status" className="text-xs font-semibold text-[var(--status-success)]">{exportStatus}</p>}

      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-sm)]">
          <span className="block text-[10px] font-bold uppercase text-[var(--muted)]">Terlewat</span>
          <span className="font-mono text-lg font-bold tabular-nums text-[var(--accent)]">{weeksLived.toLocaleString('id-ID')}</span>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-sm)]">
          <span className="block text-[10px] font-bold uppercase text-[var(--muted)]">Tersisa</span>
          <span className="font-mono text-lg font-bold tabular-nums">{remaining.toLocaleString('id-ID')}</span>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-sm)]">
          <span className="block text-[10px] font-bold uppercase text-[var(--muted)]">Persentase</span>
          <span className="font-mono text-lg font-bold tabular-nums">{pct.toFixed(1)}%</span>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-md)] sm:p-4">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold">
          {LIFE_PHASES.map((p) => (
            <span key={p.id} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: p.color }} />
              {p.label}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: CURRENT_WEEK_COLOR }} />
            Minggu Ini
          </span>
        </div>

        <WeeksGridCanvas
          birthDate={birthDate}
          targetAge={targetAge}
          weeksLived={weeksLived}
          milestones={milestones}
          dark={isDark}
          reducedMotion={reducedMotion}
          onSelectWeek={handleSelectWeek}
        />
      </div>

      {selectedWeek !== null && (
        <div className="rounded-2xl border border-[var(--accent)]/60 bg-[var(--surface)] p-4 shadow-[var(--shadow-md)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-[var(--ink)]">
                Milestone Minggu #{selectedWeek + 1}
              </h3>
              <p className="font-mono text-xs text-[var(--muted)]">
                {formatWeekAge(selectedWeek)} · {formatWeekDate(birthDate, selectedWeek)}
              </p>
            </div>
            <button type="button" onClick={() => { setSelectedWeek(null); setAnnouncement('Panel milestone ditutup.'); }}
              className="min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer rounded-xl px-3 text-xs font-bold text-[var(--muted)] transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg)]">
              Tutup
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={noteInput}
              maxLength={MILESTONE_MAX_LEN}
              placeholder="Contoh: Lulus kuliah, kerja pertama..."
              onChange={(e) => setNoteInput(sanitizeUserText(e.target.value, MILESTONE_MAX_LEN))}
              aria-label="Catatan milestone"
              className="min-h-[44px] flex-1 touch-manipulation rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
            />
            <button type="button" onClick={handleSaveMilestone}
              className="min-h-[44px] touch-manipulation cursor-pointer rounded-xl bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-ink)] shadow-[var(--shadow-sm)] transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]">
              Simpan
            </button>
          </div>
        </div>
      )}

      {milestoneEntries.length > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Daftar Milestone ({milestoneEntries.length})</h3>
          <ul className="mt-2 space-y-1.5">
            {milestoneEntries.map((item) => (
              <li key={item.key} className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)]/25 bg-[var(--bg)] px-3 py-1.5 text-xs">
                <span>
                  <strong className="font-mono text-[var(--accent)]">Mgg #{item.weekIdx + 1}</strong>{' '}
                  <span className="text-[var(--muted)]">({formatWeekDate(birthDate, item.weekIdx)})</span> - {item.note}
                </span>
                <button type="button" onClick={() => handleDeleteMilestone(item.key)} aria-label={`Hapus milestone minggu ${item.weekIdx + 1}`}
                  className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation cursor-pointer items-center justify-center rounded-xl text-[var(--status-danger)] transition-colors duration-150 ease-[var(--ease-out-expo)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg)]">
                  <TrashIcon className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
