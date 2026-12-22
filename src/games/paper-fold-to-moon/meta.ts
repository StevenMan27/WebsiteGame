import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 5,
  slug: 'paper-fold-to-moon',
  title: 'Paper Fold to the Moon',
  tagline: 'Lipat selembar kertas 0.1 mm sebanyak 42 kali hingga mencapai Bulan, atau lanjut sampai 103 lipatan kosmik.',
  category: 'exploration',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'kertas',
    'paper',
    'fold',
    'lipat',
    'bulan',
    'moon',
    'eksponensial',
    'skala',
    'neal',
  ],
  controls: {
    desktop: [
      'Klik Lipat (+1) / Buka (-1) atau tekan Space / Panah Kanan / Panah Kiri.',
      'Aktifkan Mode Kosmik setelah lipatan #42 untuk menembus hingga 103 lipatan.',
    ],
    mobile: [
      'Ketuk tombol besar Lipat (+1) dan Buka (-1).',
      'Geser slider lipatan untuk melompat cepat ke milestone mana saja.',
    ],
  },
  bestScoreLabel: 'Lipatan Tertinggi',
};
