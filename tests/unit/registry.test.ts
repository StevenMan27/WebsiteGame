import { describe, expect, it } from 'vitest';
import { GAMES, GAME_COUNT, getGame } from '../../src/registry/gamesRegistry';
import { CATEGORIES } from '../../src/registry/categories';

// Authoritative totals from plan/games/_INDEX.md (71 games, 8 categories).
const EXPECTED_CATEGORY_COUNTS: Record<string, number> = {
  ruang: 11,
  alam: 6,
  pikiran: 11,
  refleks: 12,
  kata: 4,
  cerita: 10,
  kreasi: 9,
  refleksi: 8,
};

describe('registry 71 game', () => {
  it('berisi 71 game dengan slug unik', () => {
    expect(GAME_COUNT).toBe(71);
    expect(GAMES).toHaveLength(71);
    const slugs = new Set(GAMES.map((game) => game.meta.slug));
    expect(slugs.size).toBe(71);
  });

  it('semua slug aman dan meta lengkap', () => {
    for (const game of GAMES) {
      const { meta } = game;
      expect(meta.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(meta.tagline.length).toBeGreaterThan(0);
      expect(meta.description.length).toBeGreaterThan(0);
      expect(meta.tagline.length).toBeLessThanOrEqual(42);
      expect(meta.description.length).toBeLessThanOrEqual(160);
      expect(['studio', 'immersive', 'reader']).toContain(meta.shell);
      expect(meta.controls.length).toBeGreaterThan(0);
      expect(getGame(meta.slug)).toBe(game);
    }
  });

  it('jumlah kategori persis 71', () => {
    const counts: Record<string, number> = {};
    for (const game of GAMES) {
      counts[game.meta.category] = (counts[game.meta.category] ?? 0) + 1;
    }
    expect(counts).toEqual(EXPECTED_CATEGORY_COUNTS);
    expect(CATEGORIES).toHaveLength(8);
    const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
    expect(total).toBe(71);
  });

  it('shell terbagi 16 immersive, 48 studio, 7 reader', () => {
    const shells: Record<string, number> = {};
    for (const game of GAMES) {
      shells[game.meta.shell] = (shells[game.meta.shell] ?? 0) + 1;
    }
    expect(shells).toEqual({ immersive: 16, studio: 48, reader: 7 });
  });

  it('batch 1 sampai 7 lengkap', () => {
    const batches: Record<number, number> = {};
    for (const game of GAMES) batches[game.meta.batch] = (batches[game.meta.batch] ?? 0) + 1;
    expect(Object.keys(batches).map(Number).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(Object.values(batches).reduce((sum, value) => sum + value, 0)).toBe(71);
  });

  it('game yang punya load bisa di-import dan default-nya komponen', async () => {
    const ready = GAMES.filter((game) => game.load);
    for (const game of ready) {
      const module = await game.load?.();
      expect(typeof module?.default).toBe('function');
    }
  });
});
