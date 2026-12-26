import { describe, expect, it } from 'vitest';
import { clamp, clamp01, damp, lerp, remap, wrap } from '../../src/engine/math';
import { seededRandom, shuffle } from '../../src/engine/random';
import { formatDuration, formatNumber, formatPercent } from '../../src/engine/format';
import { sanitizeIdentifier, sanitizeUserText } from '../../src/lib/sanitize';
import { packSave, safeAssign, unpackSave } from '../../src/engine/save';

describe('engine math', () => {
  it('clamps and lerps safely', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(Number.NaN, 1, 3)).toBe(1);
    expect(clamp01(2)).toBe(1);
    expect(lerp(0, 10, 0.5)).toBe(5);
    expect(remap(5, 0, 10, 0, 100)).toBe(50);
    expect(wrap(-1, 0, 10)).toBe(9);
    expect(damp(0, 10, 10, 1)).toBeCloseTo(10, 2);
  });
});

describe('engine random', () => {
  it('is deterministic per seed and shuffles without losing items', () => {
    const a = seededRandom(42);
    const b = seededRandom(42);
    expect(a()).toBe(b());
    const items = [1, 2, 3, 4, 5];
    const shuffled = shuffle(seededRandom(7), items);
    expect(shuffled).toHaveLength(items.length);
    expect([...shuffled].sort()).toEqual(items);
  });
});

describe('engine format', () => {
  it('formats numbers in Indonesian locale', () => {
    expect(formatNumber(1234.9)).toBe('1.234,9');
    expect(formatNumber(1234)).toBe('1.234');
    expect(formatPercent(0.5)).toBe('50%');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe('0');
  });
});

describe('sanitize', () => {
  it('strips markup and control characters', () => {
    expect(sanitizeUserText('<img src=x onerror=alert(1)>')).toBe('img src=x onerror=alert(1)');
    expect(sanitizeUserText('a\u200Bb\u0000c')).toBe('abc');
    const notText: unknown = 42;
    expect(sanitizeUserText(notText)).toBe('');
    expect(sanitizeIdentifier('slug_ok-1!')).toBe('slug_ok-1');
  });
});

describe('save envelope', () => {
  it('round-trips and rejects tampered data', () => {
    interface Data {
      score: number;
    }
    const guard = (value: unknown): value is Data =>
      typeof value === 'object' && value !== null && typeof (value as { score?: unknown }).score === 'number';
    const packed = packSave({ score: 12 }, 1);
    expect(unpackSave(packed, 1, guard)).toEqual({ score: 12 });
    expect(unpackSave(packed, 2, guard)).toBeNull();
    expect(unpackSave('{"v":1,"checksum":"x"}', 1, guard)).toBeNull();
    expect(unpackSave('x'.repeat(300_000), 1, guard)).toBeNull();
  });

  it('blocks prototype pollution in safeAssign', () => {
    const target: Record<string, unknown> = { score: 0 };
    safeAssign(target, { score: 5, __proto__: { polluted: true } });
    expect(target.score).toBe(5);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});
