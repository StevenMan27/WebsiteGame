import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 39,
  slug: 'circuit-flow-connect',
  title: 'Circuit Flow Connect',
  tagline: 'Hubungkan semua pasangan node berwarna di 30 level sirkuit dan isi 100% papan.',
  category: 'puzzle',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['flow', 'sirkuit', 'circuit', 'kabel', 'pipa', 'sambung', 'node', 'puzzle'],
  controls: {
    desktop: [
      'Klik dan tarik dari node berwarna menuju pasangannya tanpa memotong jalur lain.',
      'Menang saat semua pasangan tersambung dan 100% sel terisi.',
    ],
    mobile: [
      'Sentuh dan geser jari di sepanjang papan untuk menarik kabel.',
      'Geser mundur di atas jalur sendiri untuk memotong ujung kabel.',
    ],
  },
  bestScoreLabel: 'Level Selesai',
};
