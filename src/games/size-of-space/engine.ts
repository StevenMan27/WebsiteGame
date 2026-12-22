import {
  EARTH_DIAMETER_METERS,
  METERS_PER_MILE,
  clamp,
  formatCompactNumber,
  formatDistanceMeters,
  formatRatio,
  formatScientific,
  lerp,
} from '../../engine/mathUtils';
import { COSMIC_ERAS, SPACE_OBJECTS, type CosmicEra, type SpaceObject } from './data';

export const MIN_OBJECT_INDEX = 0;
export const MAX_OBJECT_INDEX = SPACE_OBJECTS.length - 1;
export const AUTO_TOUR_INTERVAL_MS = 4500;
export const TINY_RATIO_THRESHOLD = 0.004;

export interface StageObjectLayout {
  object: SpaceObject;
  index: number;
  sizePx: number;
  centerXOffsetPx: number;
  opacity: number;
  isTinyMarker: boolean;
  isNextPreview: boolean;
}

export function clampIndex(index: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.round(clamp(index, MIN_OBJECT_INDEX, MAX_OBJECT_INDEX));
}

export function getObjectAt(index: number): SpaceObject {
  const safe = clampIndex(index);
  return SPACE_OBJECTS[safe] ?? SPACE_OBJECTS[0] as SpaceObject;
}

export function getEraForIndex(index: number): CosmicEra {
  const safe = clampIndex(index);
  const found = COSMIC_ERAS.find((era) => safe >= era.startIndex && safe <= era.endIndex);
  return found ?? COSMIC_ERAS[0] as CosmicEra;
}

// Exponential damping independent of frame rate; speeds up on large scrubber jumps (<= ~0.7s).
export function stepCameraPos(current: number, target: number, dtSec: number): number {
  const safeCurrent = clamp(current, MIN_OBJECT_INDEX, MAX_OBJECT_INDEX);
  const safeTarget = clamp(target, MIN_OBJECT_INDEX, MAX_OBJECT_INDEX);
  const safeDt = clamp(dtSec, 0, 0.05);
  const distance = Math.abs(safeTarget - safeCurrent);
  if (distance < 0.001) return safeTarget;

  const lambda = distance > 3 ? Math.max(7.5, Math.min(18, 6.2 + distance * 0.25)) : 7.5;
  const factor = 1 - Math.exp(-lambda * safeDt);
  const next = lerp(safeCurrent, safeTarget, factor);
  return Math.abs(safeTarget - next) < 0.001 ? safeTarget : next;
}

export function computeLogScaleMeters(cameraPos: number): number {
  const clamped = clamp(cameraPos, MIN_OBJECT_INDEX, MAX_OBJECT_INDEX);
  const lo = Math.floor(clamped);
  const hi = Math.min(MAX_OBJECT_INDEX, lo + 1);
  const t = clamped - lo;
  const a = getObjectAt(lo).sizeMeters;
  const b = getObjectAt(hi).sizeMeters;
  const logA = Math.log10(Math.max(1e-12, a));
  const logB = Math.log10(Math.max(1e-12, b));
  const value = Math.pow(10, lerp(logA, logB, t));
  return Number.isFinite(value) && value > 0 ? value : a;
}

export function computeStageLayouts(
  cameraPos: number,
  viewportW: number,
  viewportH: number,
): readonly StageObjectLayout[] {
  const vw = Math.max(320, Number.isFinite(viewportW) ? viewportW : 1280);
  const vh = Math.max(320, Number.isFinite(viewportH) ? viewportH : 720);
  const basePx = Math.min(vw, vh) * (vw < 640 ? 0.42 : 0.44);
  const focusIdx = clampIndex(cameraPos);
  const refMeters = computeLogScaleMeters(cameraPos);
  const layouts: StageObjectLayout[] = [];

  for (let i = Math.max(0, focusIdx - 1); i <= Math.min(MAX_OBJECT_INDEX, focusIdx + 1); i += 1) {
    const obj = getObjectAt(i);
    const ratio = obj.sizeMeters / refMeters;
    if (!Number.isFinite(ratio) || ratio <= 0) continue;

    const delta = i - cameraPos;
    const isPrev = i < focusIdx;
    const isNext = i > focusIdx;
    const rawPx = basePx * ratio;
    const isTinyMarker = ratio < TINY_RATIO_THRESHOLD;

    // Limit oversized next object slightly when far outside frame so SVG bounds stay GPU-friendly.
    const clampedPx = isTinyMarker ? 8 : clamp(rawPx, 6, Math.max(vw, vh) * 4.2);

    let centerXOffsetPx = 0;
    if (isPrev) {
      const sep = Math.max(basePx * 0.56 + clampedPx * 0.5 + 34, vw * 0.22);
      centerXOffsetPx = -Math.min(vw * 0.42, sep) + (delta + 1) * basePx * 0.45;
    } else if (isNext) {
      const sep = basePx * 0.72 + Math.min(clampedPx, vw * 0.7) * 0.5 + 56;
      centerXOffsetPx = sep + (delta - 1) * basePx * 0.4;
    } else {
      centerXOffsetPx = -delta * basePx * 0.5;
    }

    const fadeDist = Math.abs(delta);
    let opacity = clamp(1.3 - fadeDist * 0.78, 0, 1);
    if (isPrev && ratio < 0.0005) opacity *= 0.65;
    if (isNext && ratio > 18) opacity = Math.min(opacity, 0.22);
    if (i === focusIdx) opacity = Math.max(opacity, 0.92);

    layouts.push({
      object: obj,
      index: i,
      sizePx: clampedPx,
      centerXOffsetPx,
      opacity,
      isTinyMarker,
      isNextPreview: isNext,
    });
  }

  return layouts;
}

export function formatMilesFromMeters(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return '0 mil';
  const miles = meters / METERS_PER_MILE;
  if (miles < 0.1) return `${(miles * 5280).toFixed(1)} kaki`;
  if (miles < 1000) return `${miles.toFixed(miles < 10 ? 2 : 0)} mil`;
  return `${formatCompactNumber(miles, 2)} mil`;
}

export function formatObjectMetrics(index: number): {
  diameterLabel: string;
  milesLabel: string;
  earthRatioLabel: string;
  prevRatioLabel: string;
} {
  const curr = getObjectAt(index);
  const earthRatio = curr.sizeMeters / EARTH_DIAMETER_METERS;
  const diameterLabel = formatDistanceMeters(curr.sizeMeters);
  const milesLabel = formatMilesFromMeters(curr.sizeMeters);
  const earthRatioLabel = `${formatRatio(earthRatio)} Bumi`;

  if (index <= 0) {
    return {
      diameterLabel,
      milesLabel,
      earthRatioLabel,
      prevRatioLabel: 'Titik awal skala kosmik',
    };
  }
  const prev = getObjectAt(index - 1);
  const ratioVsPrev = curr.sizeMeters / Math.max(1e-12, prev.sizeMeters);
  const prevRatioLabel = `${formatRatio(ratioVsPrev)} lebih besar dari ${prev.name}`;
  return { diameterLabel, milesLabel, earthRatioLabel, prevRatioLabel };
}

export function formatUniverseToAstronautRatio(): string {
  const astro = getObjectAt(0).sizeMeters;
  const uni = getObjectAt(MAX_OBJECT_INDEX).sizeMeters;
  return formatScientific(uni / astro, 2);
}
