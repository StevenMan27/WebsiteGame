import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 36,
  slug: 'zero-g-lander',
  title: 'Zero-G Asteroid Lander',
  tagline: 'Mendaratkan modul di 10 kontur asteroid dengan bahan bakar terbatas dan sudut aman.',
  category: 'physics',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['lander', 'bulan', 'asteroid', 'roket', 'pendaratan', 'gravitasi', 'zero-g', 'fisika'],
  controls: {
    desktop: [
      'Up / W untuk mendorong roket, Left/Right atau A/D untuk rotasi modul.',
      'Mendarat di landasan hijau dengan |vy|<2.2, |vx|<1.2, |sudut|<12 deg.',
    ],
    mobile: [
      'Gunakan 3 tombol besar Putar Kiri, Dorong, dan Putar Kanan di bawah arena.',
      'Hemat bahan bakar untuk skor efisiensi lebih tinggi.',
    ],
  },
  bestScoreLabel: 'Skor Total',
};
