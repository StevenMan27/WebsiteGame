import { clampFinite } from '../../engine/security';

export type MaterialId = 'iron' | 'stone' | 'gold' | 'ice';

export interface MaterialDef {
  id: MaterialId;
  label: string;
  densityKgM3: number;
  color: string;
}

export const MATERIALS: readonly MaterialDef[] = [
  { id: 'stone', label: 'Batu', densityKgM3: 3000, color: '#64748B' },
  { id: 'iron', label: 'Besi', densityKgM3: 7870, color: '#94A3B8' },
  { id: 'ice', label: 'Es Komet', densityKgM3: 917, color: '#38BDF8' },
  { id: 'gold', label: 'Emas', densityKgM3: 19300, color: '#FACC15' },
];

export interface ImpactParams {
  materialId: MaterialId;
  diameterM: number;
  velocityKmS: number;
  angleDeg: number;
}

export interface ImpactResult {
  massKg: number;
  energyJoules: number;
  megatonsTnt: number;
  airburst: boolean;
  craterKm: number;
  fireballKm: number;
  shock20PsiKm: number;
  wind1PsiKm: number;
  earthquakeMw: number;
  severityLabel: string;
}

const JOULES_PER_MEGATON = 4.184e15;

export function calculateImpact(params: ImpactParams): ImpactResult {
  const mat = MATERIALS.find((m) => m.id === params.materialId) ?? MATERIALS[0]!;
  const d = clampFinite(params.diameterM, 10, 10_000, 100);
  const vMs = clampFinite(params.velocityKmS, 11, 72, 20) * 1000;
  const angleRad = (clampFinite(params.angleDeg, 15, 90, 45) * Math.PI) / 180;

  const r = d / 2;
  const volume = (4 / 3) * Math.PI * r * r * r;
  const massKg = volume * mat.densityKgM3;
  const energyJoules = 0.5 * massKg * vMs * vMs;
  const megatonsTnt = clampFinite(energyJoules / JOULES_PER_MEGATON, 0.0001, 1e11, 1);

  const airburst = (params.materialId === 'stone' || params.materialId === 'ice') && d < 50;
  const sinScale = Math.pow(Math.sin(angleRad), 1 / 3);
  const craterKm = airburst
    ? 0
    : clampFinite((0.022 * Math.pow(energyJoules, 0.294) * sinScale) / 1000, 0.05, 450, 0.5);

  const fireballKm = clampFinite(0.28 * Math.pow(megatonsTnt, 0.35), 0.1, 600, 0.5);
  const shock20PsiKm = clampFinite(1.15 * Math.pow(megatonsTnt, 0.33), 0.3, 1400, 1);
  const wind1PsiKm = clampFinite(4.1 * Math.pow(megatonsTnt, 0.33), 1, 3200, 2);
  const earthquakeMw = clampFinite((2 / 3) * (Math.log10(Math.max(1, energyJoules)) - 4.8), 1, 11.5, 4);

  const severityLabel =
    megatonsTnt >= 1_000_000
      ? 'Kepunahan Global'
      : megatonsTnt >= 10_000
        ? 'Bencana Benua'
        : megatonsTnt >= 100
          ? 'Dampak Regional Besar'
          : megatonsTnt >= 1
            ? 'Skala Kota'
            : airburst
              ? 'Ledakan Udara (Airburst)'
              : 'Dampak Lokal';

  return {
    massKg,
    energyJoules,
    megatonsTnt,
    airburst,
    craterKm,
    fireballKm,
    shock20PsiKm,
    wind1PsiKm,
    earthquakeMw,
    severityLabel,
  };
}

export function formatMegatons(mt: number): string {
  if (mt >= 1_000_000) return `${(mt / 1_000_000).toFixed(2)} Juta Mt`;
  if (mt >= 1_000) return `${(mt / 1_000).toFixed(1)} Ribu Mt`;
  if (mt >= 1) return `${mt.toFixed(2)} Mt`;
  return `${(mt * 1000).toFixed(1)} kt`;
}
