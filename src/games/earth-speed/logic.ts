import { SPEED_OF_LIGHT_MS } from '../../engine/mathUtils';

export const EARTH_CIRCUMFERENCE_M = 40_075_017;
export const MOON_DISTANCE_M = 384_400_000;

export interface SpeedLane {
  id: string;
  label: string;
  speedLabel: string;
  speedMs: number;
  color: string;
  description: string;
}

export const SPEED_LANES: readonly SpeedLane[] = [
  {
    id: 'walk',
    label: 'Jalan Kaki',
    speedLabel: '1.4 m/s (5 km/j)',
    speedMs: 1.4,
    color: '#64748B',
    description: 'Langkah santai manusia dewasa.',
  },
  {
    id: 'cheetah',
    label: 'Cheetah',
    speedLabel: '30 m/s (108 km/j)',
    speedMs: 30,
    color: '#D97706',
    description: 'Pelari cepat di sabana Afrika.',
  },
  {
    id: 'shinkansen',
    label: 'Kereta Cepat',
    speedLabel: '88.9 m/s (320 km/j)',
    speedMs: 88.9,
    color: '#0284C7',
    description: 'Kecepatan jelajah kereta cepat modern.',
  },
  {
    id: 'earth-spin',
    label: 'Rotasi Bumi (Ekuator)',
    speedLabel: '465 m/s (1.674 km/j)',
    speedMs: 465,
    color: '#059669',
    description: 'Permukaan ekuator berputar sekali tiap 24 jam.',
  },
  {
    id: 'earth-orbit',
    label: 'Orbit Bumi Mengelilingi Matahari',
    speedLabel: '29.78 km/s',
    speedMs: 29_780,
    color: '#2563EB',
    description: 'Bumi melaju lebih cepat dari peluru di orbit tahunan.',
  },
  {
    id: 'milky-way',
    label: 'Orbit Tata Surya di Bima Sakti',
    speedLabel: '230 km/s',
    speedMs: 230_000,
    color: '#4F46E5',
    description: 'Satu putaran galaksi memakan sekitar 230 juta tahun.',
  },
  {
    id: 'great-attractor',
    label: 'Bima Sakti ke Great Attractor',
    speedLabel: '600 km/s',
    speedMs: 600_000,
    color: '#EA580C',
    description: 'Seluruh galaksi tertarik menuju anomali gravitasi raksasa.',
  },
  {
    id: 'light',
    label: 'Kecepatan Cahaya',
    speedLabel: '299.792 km/s',
    speedMs: SPEED_OF_LIGHT_MS,
    color: '#EAB308',
    description: 'Batas kecepatan mutlak di alam semesta.',
  },
];

export function computeLogSpeedRatio(speedMs: number): number {
  const minLog = Math.log10(SPEED_LANES[0]?.speedMs ?? 1);
  const maxLog = Math.log10(SPEED_OF_LIGHT_MS);
  const ratio = (Math.log10(Math.max(1, speedMs)) - minLog) / (maxLog - minLog);
  return Math.max(0.04, Math.min(1, ratio));
}

export function formatSessionDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '0 m';
  if (meters < 1000) return `${meters.toFixed(1)} m`;
  const km = meters / 1000;
  if (km < 10_000) return `${km.toLocaleString('en-US', { maximumFractionDigits: km < 100 ? 2 : 1 })} km`;
  if (km < 1_000_000) return `${Math.round(km).toLocaleString('en-US')} km`;
  return `${(km / 1_000_000).toFixed(2)} juta km`;
}

export function formatEarthLoops(meters: number): string {
  const loops = meters / EARTH_CIRCUMFERENCE_M;
  if (loops < 0.01) return `${(loops * 100).toFixed(2)}% keliling Bumi`;
  return `${loops.toFixed(loops < 10 ? 2 : 1)}× keliling Bumi`;
}

export function formatMoonTrips(meters: number): string {
  const trips = meters / MOON_DISTANCE_M;
  if (trips < 0.01) return `${(trips * 100).toFixed(2)}% jarak ke Bulan`;
  return `${trips.toFixed(trips < 10 ? 2 : 1)}× jarak ke Bulan`;
}
