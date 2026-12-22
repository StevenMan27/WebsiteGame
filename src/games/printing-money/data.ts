export interface IncomeProfile {
  readonly id: string;
  readonly name: string;
  readonly subtitle: string;
  readonly idrPerSecond: number;
  readonly accent: string;
}

export interface ComparisonItem {
  readonly id: string;
  readonly name: string;
  readonly priceIdr: number;
}

export interface BillScale {
  readonly label: string;
  readonly valueIdr: number;
  readonly color: string;
}

// 10 realistic-scale profiles expressed in IDR/second (annualized / 31,536,000s)
export const INCOME_PROFILES: readonly IncomeProfile[] = [
  { id: 'umr', name: 'UMR Jakarta', subtitle: '~Rp 5,4 jt / bulan', idrPerSecond: 2.05, accent: '#64748B' },
  { id: 'swe', name: 'Software Engineer', subtitle: '~Rp 25 jt / bulan', idrPerSecond: 9.51, accent: '#0EA5E9' },
  { id: 'doctor', name: 'Dokter Spesialis', subtitle: '~Rp 75 jt / bulan', idrPerSecond: 28.54, accent: '#10B981' },
  { id: 'ceo', name: 'CEO Startup', subtitle: '~Rp 500 jt / bulan', idrPerSecond: 190.26, accent: '#6366F1' },
  { id: 'bank', name: 'Direktur Bank Besar', subtitle: '~Rp 3 M / bulan', idrPerSecond: 1141.55, accent: '#2563EB' },
  { id: 'athlete', name: 'Pesepak Bola Top', subtitle: '~Rp 600 M / tahun', idrPerSecond: 19026, accent: '#F59E0B' },
  { id: 'conglomerate', name: 'Taipan Konglomerat', subtitle: '~Rp 15 T / tahun', idrPerSecond: 475647, accent: '#EA580C' },
  { id: 'nvidia', name: 'Pendapatan NVIDIA', subtitle: '~Rp 2.000 T / tahun', idrPerSecond: 63419584, accent: '#16A34A' },
  { id: 'apple', name: 'Pendapatan Apple', subtitle: '~Rp 6.200 T / tahun', idrPerSecond: 196600710, accent: '#0F172A' },
  { id: 'apbn', name: 'APBN Indonesia', subtitle: '~Rp 3.600 T / tahun', idrPerSecond: 114155251, accent: '#EF4444' },
];

export const COMPARISON_ITEMS: readonly ComparisonItem[] = [
  { id: 'coffee', name: 'Kopi Susu', priceIdr: 25_000 },
  { id: 'shoes', name: 'Sepatu Lari', priceIdr: 1_800_000 },
  { id: 'phone', name: 'Smartphone Flagship', priceIdr: 22_000_000 },
  { id: 'motor', name: 'Motor Matic', priceIdr: 35_000_000 },
  { id: 'car', name: 'Mobil Keluarga', priceIdr: 350_000_000 },
  { id: 'house', name: 'Rumah Kota', priceIdr: 2_500_000_000 },
  { id: 'watch', name: 'Jam Mewah Edisi Terbatas', priceIdr: 5_000_000_000 },
  { id: 'yacht', name: 'Kapal Pesiar', priceIdr: 150_000_000_000 },
  { id: 'jet', name: 'Jet Pribadi', priceIdr: 900_000_000_000 },
  { id: 'island', name: 'Pulau Pribadi', priceIdr: 2_500_000_000_000 },
];

export function resolveBillScale(idrPerSecond: number): BillScale {
  if (idrPerSecond >= 50_000_000) return { label: 'Rp 10M', valueIdr: 10_000_000_000, color: '#F59E0B' };
  if (idrPerSecond >= 1_000_000) return { label: 'Rp 1M', valueIdr: 1_000_000_000, color: '#2563EB' };
  if (idrPerSecond >= 50_000) return { label: 'Rp 100jt', valueIdr: 100_000_000, color: '#6366F1' };
  if (idrPerSecond >= 500) return { label: 'Rp 1jt', valueIdr: 1_000_000, color: '#0EA5E9' };
  return { label: 'Rp 100rb', valueIdr: 100_000, color: '#10B981' };
}

export function formatIdrCompact(amount: number): string {
  if (amount >= 1e12) return `Rp ${(amount / 1e12).toFixed(2)} T`;
  if (amount >= 1e9) return `Rp ${(amount / 1e9).toFixed(2)} M`;
  if (amount >= 1e6) return `Rp ${(amount / 1e6).toFixed(2)} jt`;
  if (amount >= 1e3) return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
  return `Rp ${amount.toFixed(amount < 100 ? 2 : 0)}`;
}

export function formatDurationNeeded(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return 'Instan';
  if (seconds < 1) return `${(seconds * 1000).toFixed(0)} ms`;
  if (seconds < 60) return `${seconds.toFixed(1)} dtk`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(1)} mnt`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} jam`;
  if (seconds < 31_536_000) return `${(seconds / 86400).toFixed(1)} hari`;
  return `${(seconds / 31_536_000).toFixed(1)} thn`;
}
