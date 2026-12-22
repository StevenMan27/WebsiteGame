import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 33,
  slug: 'pendulum-stacker',
  title: 'Pendulum Stacker',
  tagline: 'Jatuhkan balok tepat di puncak menara. Presisi <=4px menjaga lebar dan menaikkan kombo.',
  category: 'physics',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['stack', 'tumpuk', 'menara', 'balok', 'timing', 'pendulum', 'arcade', 'refleks'],
  controls: {
    desktop: [
      'Klik area arena atau tekan Spasi untuk menjatuhkan balok yang bergerak.',
      '5 PERFECT beruntun melebarkan balok kembali +10px.',
    ],
    mobile: [
      'Ketuk arena kapan saja untuk menjatuhkan balok.',
      'Tumpuk setinggi mungkin untuk memecahkan rekor.',
    ],
  },
  bestScoreLabel: 'Tinggi Menara',
};
