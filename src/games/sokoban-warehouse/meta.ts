import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 40,
  slug: 'sokoban-warehouse',
  title: 'Sokoban Warehouse',
  tagline: 'Dorong seluruh peti kayu ke ubin target biru dalam 25 level gudang berpar.',
  category: 'puzzle',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['sokoban', 'gudang', 'peti', 'kotak', 'dorong', 'warehouse', 'logika', 'puzzle'],
  controls: {
    desktop: [
      'Gunakan Panah atau WASD untuk bergerak dan mendorong peti.',
      'Tekan Z untuk Undo tak terbatas dan R untuk Reset level.',
    ],
    mobile: [
      'Gunakan D-Pad layar atau swipe 4 arah di atas papan.',
      'Peti menyala hijau ketika tepat berada di ubin target.',
    ],
  },
  bestScoreLabel: 'Level Selesai',
};
