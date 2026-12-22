import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 37,
  slug: 'laser-mirror-labyrinth',
  title: 'Laser Mirror Labyrinth',
  tagline: 'Putar cermin dan beam splitter di 20 labirin 8x8 agar seluruh sensor terkena laser.',
  category: 'physics',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['laser', 'cermin', 'mirror', 'optik', 'pantul', 'sinar', 'labirin', 'puzzle'],
  controls: {
    desktop: [
      'Klik cermin (/) atau (\\) dan splitter (+) untuk memutar orientasi sinar.',
      'Aktifkan semua sensor hijau secara bersamaan untuk lulus level.',
    ],
    mobile: [
      'Ketuk sel cermin atau splitter langsung di papan 8x8.',
      'Selesaikan dengan sesedikit mungkin klik untuk skor efisiensi tinggi.',
    ],
  },
  bestScoreLabel: 'Level Selesai',
};
