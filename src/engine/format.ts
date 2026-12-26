const NUMBER_FORMAT = new Intl.NumberFormat('id-ID');
const COMPACT_FORMAT = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 });

function safeNumber(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

export function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(safeNumber(value));
}

export function formatCompact(value: number): string {
  const n = safeNumber(value);
  if (Math.abs(n) < 10000) return NUMBER_FORMAT.format(Math.round(n));
  return COMPACT_FORMAT.format(n);
}

export function formatDecimal(value: number, digits = 1): string {
  const safe = safeNumber(value);
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(safe);
}

export function formatPercent(ratio: number, digits = 0): string {
  return `${formatDecimal(safeNumber(ratio) * 100, digits)}%`;
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(safeNumber(totalSeconds)));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function formatMilliseconds(ms: number): string {
  const safe = Math.max(0, safeNumber(ms));
  return `${Math.round(safe)} ms`;
}

export function formatClock(ms: number): string {
  const safe = Math.max(0, safeNumber(ms));
  const minutes = Math.floor(safe / 60000);
  const seconds = Math.floor((safe % 60000) / 1000);
  const tenths = Math.floor((safe % 1000) / 100);
  return `${minutes}:${seconds.toString().padStart(2, '0')}.${tenths}`;
}

export function formatBytes(bytes: number): string {
  const safe = Math.max(0, safeNumber(bytes));
  if (safe < 1024) return `${Math.round(safe)} B`;
  if (safe < 1024 * 1024) return `${formatDecimal(safe / 1024, 1)} KB`;
  return `${formatDecimal(safe / (1024 * 1024), 1)} MB`;
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}
