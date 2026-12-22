import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 42,
  slug: 'asteroid-impact-lab',
  title: 'Asteroid Impact Simulator',
  tagline: 'Jatuhkan asteroid ke 12 kota dunia dan amati 4 cincin dampak, kawah, serta gempa Mw.',
  category: 'physics',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['asteroid', 'meteor', 'kawah', 'dampak', 'bumi', 'peta', 'ledakan', 'fisika'],
  controls: {
    desktop: [
      'Pilih salah satu dari 12 kota atau klik titik bebas di peta dunia.',
      'Atur material, diameter, kecepatan, dan sudut masuk lalu klik Luncurkan!',
    ],
    mobile: [
      'Ketuk titik sasaran di peta atau pilih kota dari daftar cepat.',
      'Geser slider parameter untuk melihat perubahan energi kinetik dan airburst.',
    ],
  },
  bestScoreLabel: 'Energi Maks (Mt)',
};
