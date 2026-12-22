import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 9,
  slug: 'odd-hue-spotter',
  title: 'Odd Hue Spotter',
  tagline: 'Temukan 1 kotak warna berbeda sebelum waktu 60 detik habis saat grid membesar dan selisih HSL makin tipis.',
  category: 'reflex',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'warna',
    'color',
    'hue',
    'mata',
    'vision',
    'beda',
    'grid',
    'spotter',
  ],
  controls: {
    desktop: [
      'Klik 1 kotak yang memiliki warna sedikit berbeda (+1s benar, -2s salah).',
      'Saat waktu habis, kotak yang benar otomatis disorot.',
    ],
    mobile: [
      'Ketuk kotak warna yang berbeda secepat mungkin.',
      'Grid otomatis menyesuaikan ukuran layar ponsel hingga 8x8.',
    ],
  },
  bestScoreLabel: 'Best Level',
};
