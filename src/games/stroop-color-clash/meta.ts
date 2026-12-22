import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 10,
  slug: 'stroop-color-clash',
  title: 'Stroop Color Clash',
  tagline: 'Pilih WARNA TINTA kata, bukan tulisannya! Dua mode: Sprint 45s dan Survival 3 Nyawa.',
  category: 'reflex',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'stroop',
    'warna',
    'tinta',
    'fokus',
    'otak',
    'brain',
    'refleks',
    'clash',
  ],
  controls: {
    desktop: [
      'Klik tombol warna atau tekan angka 1-6 sesuai warna tinta kata.',
      'Pilih mode Sprint 45s atau Survival 3 Nyawa sebelum mulai.',
    ],
    mobile: [
      'Ketuk tombol warna besar sesuai WARNA TINTA tulisan.',
      'Kombo berturut-turut menaikkan pengali skor hingga x5.',
    ],
  },
  bestScoreLabel: 'Best Score',
};
