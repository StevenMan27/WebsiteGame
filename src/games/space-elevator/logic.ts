import { ALTITUDE_STOPS, MAX_ALTITUDE_KM } from './data';
import type { AltitudeStop } from './data';

/**
 * Pemetaan non-linier t in [0..1] -> km:
 * 0.00..0.45 memetakan presisi tinggi 0..100 km (atmosfer -> Garis Karman)
 * 0.45..1.00 memetakan secara logaritmik 100..100.000 km
 */
export function sliderToKm(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  if (c <= 0.45) {
    const local = c / 0.45;
    return Math.round(local * local * 100 * 100) / 100;
  }
  const logFrac = (c - 0.45) / 0.55;
  return Math.round(100 * Math.pow(MAX_ALTITUDE_KM / 100, logFrac));
}

export function kmToSlider(km: number): number {
  const clamped = Math.max(0, Math.min(MAX_ALTITUDE_KM, km));
  if (clamped <= 100) {
    return Math.sqrt(clamped / 100) * 0.45;
  }
  const logFrac = Math.log(clamped / 100) / Math.log(MAX_ALTITUDE_KM / 100);
  return 0.45 + logFrac * 0.55;
}

export function windVolumeForKm(km: number): number {
  if (km >= 100) return 0; // Ruang hampa total di atas Garis Karman
  return Math.max(0, 1 - km / 100);
}

export function skyBgForKm(km: number): string {
  if (km < 5) return '#38BDF8';
  if (km < 15) return '#0284C7';
  if (km < 40) return '#1D4ED8';
  if (km < 80) return '#1E3A8A';
  if (km < 100) return '#0F172A';
  return '#020617';
}

export function nearestStop(km: number): AltitudeStop {
  let best = ALTITUDE_STOPS[0]!;
  let bestDist = Infinity;
  for (const stop of ALTITUDE_STOPS) {
    const d = Math.abs(Math.log10(km + 0.5) - Math.log10(stop.km + 0.5));
    if (d < bestDist) {
      bestDist = d;
      best = stop;
    }
  }
  return best;
}

export function formatAltitude(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 100) return `${km.toFixed(1)} km`;
  return `${Math.round(km).toLocaleString('id-ID')} km`;
}
