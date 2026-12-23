import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, type Transition } from 'framer-motion';
import { drawRoundedRect, renderAndExportPng } from '../../engine/exportCanvasPng';
import { resolveTransition } from '../../engine/motionPresets';
import { sanitizeUserText } from '../../engine/security';
import { useSound } from '../../engine/useSound';
import { useAppContext } from '../../app/components/AppContext';
import { DownloadIcon } from '../../app/components/Icons';
import { BIRTH_PRESETS } from './data';
import {
  computeLifeStats,
  formatBillions,
  formatIntId,
  todayIsoString,
  validateBirthDate,
} from './logic';

const HEART_TRANSITION: Transition = { duration: 0.833, repeat: Infinity, ease: 'easeInOut' };
const DATE_MAX_LEN = 10;

function buildAnnouncement(isoDate: string): string {
  const nowMs = Date.now();
  const parsed = validateBirthDate(isoDate, new Date(nowMs));
  if (!parsed) return 'Tanggal lahir tidak valid.';
  const stats = computeLifeStats(parsed, nowMs);
  return `Usia ${stats.yearsExact.toFixed(2)} tahun, ${formatIntId(stats.heartbeats)} detak jantung, ${formatIntId(stats.daysAlive)} hari dijalani.`;
}

function HeartSvg({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className="w-5 h-5 shrink-0 text-[#DC2626]"
      fill="currentColor"
      aria-hidden="true"
      animate={reducedMotion ? undefined : { scale: [1, 1.18, 1] }}
      transition={resolveTransition(HEART_TRANSITION, reducedMotion)}
    >
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </motion.svg>
  );
}

export default function LifeStatsGame() {
  const { reducedMotion } = useAppContext();
  const sound = useSound();
  const [isoInput, setIsoInput] = useState<string>('1995-08-17');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState<string>(() => buildAnnouncement('1995-08-17'));
  const exportTimerRef = useRef<number>(0);
  const maxDate = useMemo(() => todayIsoString(), []);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) setNowMs(Date.now());
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => () => {
    if (exportTimerRef.current !== 0) window.clearTimeout(exportTimerRef.current);
  }, []);

  const applyBirthDate = (raw: string): void => {
    const next = sanitizeUserText(raw, DATE_MAX_LEN);
    setIsoInput(next);
    setAnnouncement(buildAnnouncement(next));
  };

  const validBirth = useMemo(() => validateBirthDate(isoInput, new Date(nowMs)), [isoInput, nowMs]);
  const stats = useMemo(
    () => (validBirth ? computeLifeStats(validBirth, nowMs) : null),
    [validBirth, nowMs]
  );

  const handleExportPng = async (): Promise<void> => {
    if (!stats || !validBirth) return;
    setExportMsg('Menyiapkan kartu PNG...');
    const ok = await renderAndExportPng(920, 560, `life-stats-${isoInput}`, (ctx, w, h) => {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, w, h);

      drawRoundedRect(ctx, 44, 40, w - 88, h - 80, 16);
      ctx.fillStyle = '#0F172A';
      ctx.fill();

      drawRoundedRect(ctx, 36, 32, w - 88, h - 80, 16);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0F172A';
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '700 32px "Space Grotesk", sans-serif';
      ctx.fillText('Life Stats', 74, 96);

      ctx.fillStyle = '#475569';
      ctx.font = '600 16px "JetBrains Mono", monospace';
      ctx.fillText(
        `Tanggal Lahir: ${validBirth.toLocaleDateString('id-ID')} • Usia ${stats.yearsExact.toFixed(2)} tahun`,
        74,
        128
      );

      const cards: Array<[string, string]> = [
        ['Detak Jantung (~72/m)', `${formatIntId(stats.heartbeats)} kali`],
        ['Tarikan Napas (~16/m)', `${formatIntId(stats.breaths)} kali`],
        ['Kedipan Mata (~15/m)', `${formatIntId(stats.blinks)} kali`],
        ['Jam Tidur Kumulatif', `${formatIntId(stats.sleepHours)} jam`],
        ['Darah Dipompa (5 L/m)', `${formatIntId(stats.bloodLiters)} liter`],
        ['Jarak Orbit Bumi', `${formatIntId(stats.earthOrbitKm)} km`],
        ['Bulan Purnama', `${formatIntId(stats.fullMoons)} kali`],
        ['Populasi Lahir -> Kini', `${formatBillions(stats.populationAtBirth)} -> ${formatBillions(stats.populationNow)}`],
      ];

      cards.forEach(([label, value], i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const cx = 74 + col * 392;
        const cy = 160 + row * 78;
        drawRoundedRect(ctx, cx, cy, 372, 64, 10);
        ctx.fillStyle = '#F1F5F9';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0F172A';
        ctx.stroke();
        ctx.fillStyle = '#475569';
        ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(label, cx + 16, cy + 24);
        ctx.fillStyle = '#0F172A';
        ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillText(value, cx + 16, cy + 48);
      });

      ctx.fillStyle = '#64748B';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText('WebsiteGame Playground • 100% Client-Side', 74, h - 72);
    });
    setExportMsg(ok ? 'Kartu PNG berhasil diunduh.' : 'Gagal mengekspor gambar PNG.');
    sound.success();
    if (exportTimerRef.current !== 0) window.clearTimeout(exportTimerRef.current);
    exportTimerRef.current = window.setTimeout(() => {
      exportTimerRef.current = 0;
      setExportMsg(null);
    }, 2500);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="ls-birth-date" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Tanggal Lahir (1900 - hari ini)
            </label>
            <input
              id="ls-birth-date"
              type="date"
              min="1900-01-01"
              max={maxDate}
              maxLength={DATE_MAX_LEN}
              value={isoInput}
              onChange={(e) => applyBirthDate(e.target.value)}
              className="min-h-[44px] touch-manipulation px-3 font-mono text-sm rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BIRTH_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isoInput === preset.isoDate}
                onClick={() => {
                  applyBirthDate(preset.isoDate);
                  sound.click();
                }}
                className={`tactile-btn-flat touch-manipulation min-h-[44px] px-3 text-xs font-bold ${
                  isoInput === preset.isoDate
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={!stats}
          onClick={() => void handleExportPng()}
          className="tactile-btn touch-manipulation inline-flex items-center gap-1.5 min-h-[44px] px-4 text-xs sm:text-sm font-bold bg-[var(--bg-surface)] text-[var(--text-primary)]"
        >
          <DownloadIcon className="w-4 h-4" />
          <span>Export Ringkasan PNG</span>
        </button>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {exportMsg && (
        <p role="status" className="text-xs font-semibold text-[var(--status-success)]">
          {exportMsg}
        </p>
      )}

      {!stats ? (
        <div role="alert" className="rounded-[var(--radius-card)] border border-[var(--status-danger)] bg-[var(--bg-surface)] p-5 text-sm font-semibold text-[var(--status-danger)]">
          Masukkan tanggal lahir yang valid antara tahun 1900 hingga hari ini.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {[
              { id: 'sec', label: 'Detik Hidup', value: formatIntId(stats.secondsAlive), sub: `${stats.yearsExact.toFixed(6)} tahun` },
              { id: 'heart', label: 'Detak Jantung (~72/m)', value: formatIntId(stats.heartbeats), sub: 'Estimasi detak istirahat', heart: true },
              { id: 'breath', label: 'Tarikan Napas (~16/m)', value: formatIntId(stats.breaths), sub: `${formatIntId(stats.daysAlive)} hari dijalani` },
              { id: 'blink', label: 'Kedipan Mata (~15/m)', value: formatIntId(stats.blinks), sub: 'Rata-rata manusia' },
              { id: 'sleep', label: 'Jam Tidur Kumulatif', value: `${formatIntId(stats.sleepHours)} jam`, sub: `~${(stats.sleepHours / 8766).toFixed(1)} tahun tertidur` },
              { id: 'blood', label: 'Darah Dipompa (5 L/m)', value: `${formatIntId(stats.bloodLiters)} L`, sub: 'Sirkulasi sepanjang hidup' },
              { id: 'orbit', label: 'Jarak Orbit Bumi', value: `${formatIntId(stats.earthOrbitKm)} km`, sub: '29,78 km/detik mengitari Matahari' },
              { id: 'moon', label: 'Bulan Purnama Terlewati', value: formatIntId(stats.fullMoons), sub: 'Siklus sinodik 29,53 hari' },
              { id: 'pop', label: 'Populasi Dunia', value: `${formatBillions(stats.populationAtBirth)} -> ${formatBillions(stats.populationNow)}`, sub: 'Saat lahir hingga hari ini' },
            ].map((card) => (
              <article
                key={card.id}
                className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xs font-semibold text-[var(--text-secondary)]">{card.label}</h2>
                  {card.heart && <HeartSvg reducedMotion={reducedMotion} />}
                </div>
                <p className="font-mono text-xl font-bold tabular-nums break-words">{card.value}</p>
                <p className="text-[11px] font-mono text-[var(--text-secondary)] tabular-nums">{card.sub}</p>
              </article>
            ))}
          </div>

          <section
            aria-label="Garis waktu peristiwa sejarah"
            className="rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] p-4 sm:p-5 space-y-3"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold">Sejarah Selama Hidup Anda</h2>
              <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                {stats.eventsWitnessed.length} peristiwa tercatat
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
              {stats.eventsWitnessed.map((evt, idx) => (
                <div
                  key={`${evt.year}-${idx}`}
                  className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-2.5"
                >
                  <span className="shrink-0 px-2 py-0.5 rounded-[var(--radius-badge)] bg-[var(--accent)] text-[var(--accent-ink)] font-mono text-xs font-bold tabular-nums">
                    {evt.year}
                  </span>
                  <span className="text-xs leading-relaxed text-[var(--text-primary)]">{evt.title}</span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
