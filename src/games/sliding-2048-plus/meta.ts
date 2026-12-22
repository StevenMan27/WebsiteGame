import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 23,
  slug: 'sliding-2048-plus',
  title: '2048 Tactical',
  tagline: 'Geser dan gabungkan ubin di papan 4x4 atau 5x5, dengan 3 kuota Undo dan mode endless.',
  category: 'puzzle',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['2048', 'geser', 'slide', 'angka', 'merge', 'taktis', 'grid', 'puzzle'],
  controls: {
    desktop: [
      'Gunakan tombol Panah atau WASD untuk menggeser semua ubin.',
      'Tekan U atau tombol Undo untuk membatalkan langkah (3 kuota per sesi).',
    ],
    mobile: [
      'Swipe ke 4 arah pada papan untuk menggeser ubin.',
      'Ketuk tombol Undo untuk mundur satu langkah.',
    ],
  },
  bestScoreLabel: 'Skor Tertinggi',
};
