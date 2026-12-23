import {
  EARTH_DIAMETER_METERS,
  METERS_PER_MILE,
  clamp,
  formatCompactNumber,
  formatScientific,
  lerp,
} from '../../engine/mathUtils';
import { COSMIC_ERAS, SPACE_OBJECTS, type CosmicEra, type SpaceObject } from './data';

export const MIN_OBJECT_INDEX = 0;
export const MAX_OBJECT_INDEX = SPACE_OBJECTS.length - 1;
export const AUTO_TOUR_INTERVAL_MS = 4500;
export const TINY_RATIO_THRESHOLD = 0.08;

const FALLBACK_OBJECT: SpaceObject = {
  id: 1, key: 'astronaut', name: 'Astronaut', eraId: 1,
  sizeMeters: 1.8, color: '#E2E8F0', secondary: '#3B82F6', fact: 'Titik awal skala kosmik.',
};
const FALLBACK_ERA: CosmicEra = {
  id: 1, name: 'Era 1: Buatan Manusia & Asteroid', shortName: 'Manusia',
  startIndex: 0, endIndex: 8, accent: '#3B82F6',
};
const ID_INT = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const ID_DEC1 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const ID_DEC2 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export interface StageObjectLayout {
  object: SpaceObject;
  index: number;
  role: 'prev' | 'hero' | 'next';
  sizePx: number;
  centerXOffsetPx: number;
  opacity: number;
  zIndex: number;
  isTinyMarker: boolean;
  ratioToHero: number;
  shortSizeLabel: string;
  ratioLabel: string;
}

export function clampIndex(index: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.round(clamp(index, MIN_OBJECT_INDEX, MAX_OBJECT_INDEX));
}

export function getObjectAt(index: number): SpaceObject {
  const safe = clampIndex(index);
  return SPACE_OBJECTS[safe] ?? SPACE_OBJECTS[0] ?? FALLBACK_OBJECT;
}

export function getEraForIndex(index: number): CosmicEra {
  const safe = clampIndex(index);
  return COSMIC_ERAS.find((era) => safe >= era.startIndex && safe <= era.endIndex) ?? COSMIC_ERAS[0] ?? FALLBACK_ERA;
}

export function stepCameraPos(current: number, target: number, dtSec: number): number {
  const safeCurrent = clamp(current, MIN_OBJECT_INDEX, MAX_OBJECT_INDEX);
  const safeTarget = clamp(target, MIN_OBJECT_INDEX, MAX_OBJECT_INDEX);
  const safeDt = clamp(dtSec, 0, 0.05);
  const distance = Math.abs(safeTarget - safeCurrent);
  if (distance < 0.001) return safeTarget;
  const lambda = distance > 3 ? clamp(6.2 + distance * 0.25, 7.5, 18) : 7.5;
  const next = lerp(safeCurrent, safeTarget, 1 - Math.exp(-lambda * safeDt));
  return Math.abs(safeTarget - next) < 0.001 ? safeTarget : next;
}

export function formatIdDistanceMeters(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return '0 m';
  const ly = 9.4607304725808e15;
  const au = 149_597_870_700;
  if (meters < 1000) return `${meters < 100 ? ID_DEC1.format(meters) : ID_INT.format(meters)} m`;
  const km = meters / 1000;
  if (km < 1e6) return `${km < 100 ? ID_DEC1.format(km) : ID_INT.format(km)} km`;
  if (meters < ly * 0.1) return `${ID_DEC2.format(meters / au)} AU`;
  const lightYears = meters / ly;
  if (lightYears < 1e3) return `${lightYears < 10 ? ID_DEC2.format(lightYears) : ID_DEC1.format(lightYears)} thn cahaya`;
  return `${formatCompactNumber(lightYears, 1).replace('.', ',')} thn cahaya`;
}

export function formatMilesOrFeetId(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return '0 kaki';
  const miles = meters / METERS_PER_MILE;
  if (miles < 0.1) return `${ID_DEC1.format(meters * 3.28084)} kaki`;
  if (miles < 1000) return `${miles < 10 ? ID_DEC2.format(miles) : ID_INT.format(miles)} mil`;
  return `${formatCompactNumber(miles, 2).replace('.', ',')} mil`;
}

export function formatMultiplierId(ratio: number): string {
  if (!Number.isFinite(ratio) || ratio <= 0) return '0×';
  if (ratio >= 1e6) return `${formatScientific(ratio, 2).replace('.', ',')}×`;
  if (ratio >= 100) return `${ID_INT.format(ratio)}×`;
  if (ratio >= 10) return `${ID_DEC1.format(ratio)}×`;
  if (ratio >= 1) return `${ID_DEC2.format(ratio)}×`;
  return `${ID_DEC2.format(ratio)}×`;
}

export function formatEarthComparisonId(meters: number): string {
  const ratio = meters / EARTH_DIAMETER_METERS;
  if (!Number.isFinite(ratio) || ratio <= 0) return '-';
  if (ratio < 0.0001) {
    const inv = EARTH_DIAMETER_METERS / meters;
    return inv >= 1e9
      ? `1 : ${formatScientific(inv, 1).replace('.', ',')} Bumi`
      : `1 : ${ID_INT.format(Math.round(inv))} Bumi`;
  }
  if (ratio < 1) {
    const pct = ratio * 100;
    return pct < 1 ? `${ID_DEC2.format(pct)}% Bumi` : `${ID_DEC1.format(pct)}% Bumi`;
  }
  return `${formatMultiplierId(ratio)} Bumi`;
}

export function computeHeroSizePx(viewportW: number, viewportH: number): number {
  const vw = Math.max(320, Number.isFinite(viewportW) ? viewportW : 1280);
  const vh = Math.max(320, Number.isFinite(viewportH) ? viewportH : 720);
  return clamp(Math.min(vw * 0.42, vh * 0.42), 180, 420);
}

export function computeStageLayouts(
  cameraPos: number,
  viewportW: number,
  viewportH: number,
): readonly StageObjectLayout[] {
  const vw = Math.max(320, Number.isFinite(viewportW) ? viewportW : 1280);
  const vh = Math.max(320, Number.isFinite(viewportH) ? viewportH : 720);
  const heroPx = computeHeroSizePx(vw, vh);
  const compact = vw < 720;
  const focusIdx = clampIndex(cameraPos);
  const heroObj = getObjectAt(focusIdx);
  const layouts: StageObjectLayout[] = [];
  const gap = compact ? 22 : clamp(vw * 0.05, 44, 96);

  for (let i = Math.max(0, focusIdx - 1); i <= Math.min(MAX_OBJECT_INDEX, focusIdx + 1); i += 1) {
    const obj = getObjectAt(i);
    const delta = i - cameraPos;
    const role: 'prev' | 'hero' | 'next' = i < focusIdx ? 'prev' : i > focusIdx ? 'next' : 'hero';
    const ratioToHero = obj.sizeMeters / Math.max(1e-12, heroObj.sizeMeters);
    const isTinyMarker = role === 'prev' && ratioToHero < TINY_RATIO_THRESHOLD;

    // Hard caps prevent oversized blurry neighbors from stacking behind the hero.
    let sizePx = heroPx;
    let centerXOffsetPx = -delta * (compact ? 110 : 180);
    let opacity = 1;
    let zIndex = 20;

    if (role === 'prev') {
      sizePx = isTinyMarker ? 12 : clamp(heroPx * ratioToHero, 38, compact ? 84 : 140);
      const maxOffset = vw * 0.44 - sizePx * 0.5;
      centerXOffsetPx = -Math.min(maxOffset, heroPx * 0.5 + sizePx * 0.5 + gap) + (delta + 1) * 48;
      opacity = clamp(0.82 - Math.abs(delta + 1) * 0.5, 0, 0.84);
      zIndex = 12;
    } else if (role === 'next') {
      sizePx = compact ? 76 : clamp(vw * 0.1, 96, 128);
      const maxOffset = vw * 0.44 - sizePx * 0.5;
      centerXOffsetPx = Math.min(maxOffset, heroPx * 0.5 + sizePx * 0.5 + gap) + (delta - 1) * 48;
      opacity = clamp(0.66 - Math.abs(delta - 1) * 0.45, 0, 0.72);
      zIndex = 10;
    } else {
      const transitionScale = clamp(1 - Math.abs(delta) * 0.22, 0.72, 1);
      sizePx = heroPx * transitionScale;
      opacity = clamp(1 - Math.abs(delta) * 0.35, 0.4, 1);
    }

    const ratioLabel = role === 'prev'
      ? `${formatMultiplierId(1 / Math.max(1e-12, ratioToHero))} lebih kecil`
      : role === 'next'
        ? `${formatMultiplierId(ratioToHero)}`
        : '';

    layouts.push({
      object: obj, index: i, role, sizePx, centerXOffsetPx, opacity, zIndex,
      isTinyMarker, ratioToHero, shortSizeLabel: formatIdDistanceMeters(obj.sizeMeters), ratioLabel,
    });
  }

  return layouts;
}

export function formatObjectMetrics(index: number): {
  diameterLabel: string;
  milesLabel: string;
  earthRatioLabel: string;
  prevRatioLabel: string;
} {
  const curr = getObjectAt(index);
  const diameterLabel = formatIdDistanceMeters(curr.sizeMeters);
  const milesLabel = formatMilesOrFeetId(curr.sizeMeters);
  const earthRatioLabel = formatEarthComparisonId(curr.sizeMeters);
  if (index <= 0) {
    return { diameterLabel, milesLabel, earthRatioLabel, prevRatioLabel: 'Titik awal skala kosmik' };
  }
  const prev = getObjectAt(index - 1);
  const ratioVsPrev = curr.sizeMeters / Math.max(1e-12, prev.sizeMeters);
  return {
    diameterLabel,
    milesLabel,
    earthRatioLabel,
    prevRatioLabel: `${formatMultiplierId(ratioVsPrev)} ${prev.name}`,
  };
}

export function formatUniverseToAstronautRatio(): string {
  return formatScientific(getObjectAt(MAX_OBJECT_INDEX).sizeMeters / getObjectAt(0).sizeMeters, 2).replace('.', ',');
}
