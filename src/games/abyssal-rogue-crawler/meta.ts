import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 62,
  slug: 'abyssal-rogue-crawler',
  title: 'Abyssal Rogue Crawler',
  tagline: 'Taklukkan 50 lantai dungeon prosedural turn-based, 5 Boss utama, loot langka, dan mode Abyss+ Endless.',
  category: 'marathon',
  duration: 'marathon',
  immersive: false,
  supportsSaveExport: true,
  keywords: ['roguelike', 'dungeon', 'rpg', 'crawler', 'boss', 'loot', 'turn-based', 'marathon'],
  controls: {
    desktop: [
      'Gerak dengan WASD atau tombol Panah; tabrak musuh untuk menyerang otomatis (bump-to-attack).',
      'Tekan 1–4 untuk Skill aktif, P untuk Potion, dan Save di header untuk ekspor/impor Base64.',
    ],
    mobile: [
      'Gunakan D-Pad virtual di bawah peta untuk bergerak dan menyerang musuh.',
      'Ketuk tombol Skill atau Potion kapan saja; progres tersimpan otomatis tiap ganti lantai.',
    ],
  },
  bestScoreLabel: 'Lantai Tertinggi',
};
