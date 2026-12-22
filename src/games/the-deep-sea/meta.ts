import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 48,
  slug: 'the-deep-sea',
  title: 'The Deep Sea',
  tagline: 'Menyelam dari ombak permukaan hingga 10.924 m Challenger Deep melewati 55+ spesies.',
  category: 'exploration',
  duration: 'medium',
  immersive: true,
  supportsSaveExport: false,
  keywords: ['laut', 'deep sea', 'samudra', 'palung', 'mariana', 'ikan', 'kedalaman', 'neal'],
  controls: {
    desktop: [
      'Scroll mouse ke bawah untuk menyelam atau gunakan tombol Quick-Jump 5 zona.',
      'Di bawah 3.500 m, gerakkan kursor untuk menyalakan senter bawah laut.',
    ],
    mobile: [
      'Gulir vertikal untuk menyelam melewati 5 zona samudra.',
      'Sentuh layar di zona gelap untuk mengarahkan sorotan senter.',
    ],
  },
  bestScoreLabel: 'Kedalaman Maks (m)',
};
