import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 20,
  slug: 'dark-patterns-museum',
  title: 'Dark Patterns UX Museum',
  tagline: 'Lolos dari 10 jebakan desain manipulatif dunia nyata dan uji ketahanan UX Anda.',
  category: 'experiment',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'ux',
    'dark pattern',
    'jebakan',
    'popup',
    'cookie',
    'ui',
    'edukasi',
    'museum',
  ],
  controls: {
    desktop: [
      'Amati setiap antarmuka dengan teliti sebelum mengklik tombol.',
      'Temukan opsi aman tanpa menekan jebakan untuk meraih skor 100.',
    ],
    mobile: [
      'Semua 10 level dirancang agar 100% bisa diselesaikan dengan sentuhan.',
      'Baca kartu edukasi UX di tiap akhir level untuk mengenali pola aslinya.',
    ],
  },
  bestScoreLabel: 'Skor Ketahanan',
};
