import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 35,
  slug: 'gravity-slingshot',
  title: 'Gravity Slingshot',
  tagline: 'Luncurkan wahana melewati tarikan gravitasi 1-4 planet menuju portal dalam 15 level.',
  category: 'physics',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['gravitasi', 'gravity', 'orbit', 'planet', 'slingshot', 'roket', 'portal', 'fisika'],
  controls: {
    desktop: [
      'Klik dan tarik mundur dari wahana untuk membidik dengan 20 titik prediksi lintasan.',
      'Lepas mouse untuk meluncurkan wahana melewati gravitasi planet.',
    ],
    mobile: [
      'Sentuh dan tarik mundur dari wahana dengan satu jari.',
      'Arahkan lengkungan lintasan menuju portal biru di sisi lawan.',
    ],
  },
  bestScoreLabel: 'Total Bintang',
};
