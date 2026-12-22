import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 34,
  slug: 'brick-breaker-overdrive',
  title: 'Brick Breaker Overdrive',
  tagline: '20 stage + mode Endless dengan bata baja, bata peledak 3x3, dan 4 power-up.',
  category: 'physics',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['brick', 'arkanoid', 'breakout', 'bola', 'bata', 'paddle', 'arcade', 'stage'],
  controls: {
    desktop: [
      'Gerakkan mouse atau tekan Panah Kiri/Kanan (A/D) untuk mengendalikan paddle.',
      'Tangkap power-up jatuh: Multi-Ball, Wide Paddle, Slow Ball, Extra Life.',
    ],
    mobile: [
      'Geser jari di arena untuk menggerakkan paddle dengan respons instan.',
      'Pecahkan bata peledak untuk menyapu area 3x3.',
    ],
  },
  bestScoreLabel: 'Skor Tertinggi',
};
