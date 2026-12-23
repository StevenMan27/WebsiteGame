import { P0_ATM, hydrostaticPressurePa } from '../../engine/physics';
import { MAX_DEPTH_M, OCEAN_ZONES } from './data';
import type { OceanZone } from './data';

const FALLBACK_ZONE: OceanZone = {
  id: 'sunlight',
  label: 'Sunlight',
  minM: 0,
  maxM: 200,
  color: '#0284C7',
};

export const PX_PER_METER = 1.65;
export const WINDOW_RADIUS_M = 600;

export function depthToY(depthM: number): number {
  return Math.max(0, Math.min(MAX_DEPTH_M, depthM)) * PX_PER_METER;
}

export function yToDepth(y: number): number {
  return Math.max(0, Math.min(MAX_DEPTH_M, Math.round(y / PX_PER_METER)));
}

export function pressureAtm(depthM: number): number {
  return hydrostaticPressurePa(depthM) / P0_ATM;
}

export function zoneForDepth(depthM: number): OceanZone {
  for (const z of OCEAN_ZONES) {
    if (depthM >= z.minM && depthM <= z.maxM) return z;
  }
  return OCEAN_ZONES[OCEAN_ZONES.length - 1] ?? FALLBACK_ZONE;
}

export function oceanBgColor(depthM: number): string {
  if (depthM < 200) return '#0284C7';
  if (depthM < 600) return '#0369A1';
  if (depthM < 1000) return '#1E3A8A';
  if (depthM < 2500) return '#0F172A';
  if (depthM < 4500) return '#070B14';
  if (depthM < 7500) return '#03060C';
  return '#010205';
}
