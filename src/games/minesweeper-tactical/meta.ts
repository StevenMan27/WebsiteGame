import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 24,
  slug: 'minesweeper-tactical',
  title: 'Minesweeper Tactical',
  tagline: 'Bersihkan papan ranjau 9x9, 16x16, atau 16x30 dengan klik pertama dijamin aman.',
  category: 'puzzle',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['minesweeper', 'ranjau', 'bom', 'bendera', 'grid', 'logika', 'taktis', 'puzzle'],
  controls: {
    desktop: [
      'Klik kiri untuk membuka sel, klik kanan untuk memasang atau melepas bendera.',
      'Klik angka terbuka (chord-click) saat jumlah bendera di sekitarnya sudah pas.',
    ],
    mobile: [
      'Gunakan tombol besar Mode Gali / Mode Bendera untuk berganti aksi ketuk.',
      'Ketuk angka terbuka saat bendera sekitarnya cocok untuk membuka cepat.',
    ],
  },
  bestScoreLabel: 'Best Time',
};
