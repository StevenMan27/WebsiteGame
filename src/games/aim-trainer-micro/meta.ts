import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 22,
  slug: 'aim-trainer-micro',
  title: 'Aim Trainer Micro',
  tagline: 'Latih bidikan lewat Precision, Gridshot, dan target pantul. Hitung akurasi dan reaksimu.',
  category: 'reflex',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['aim', 'bidik', 'target', 'fps', 'gridshot', 'refleks', 'klik', 'presisi'],
  controls: {
    desktop: [
      'Klik target secepat dan setepat mungkin. Klik meleset menurunkan akurasi.',
      'Pilih mode: Precision, Gridshot 30s, atau Moving Targets 30s.',
    ],
    mobile: [
      'Ketuk target langsung, respons terjadi saat jari menyentuh layar.',
      'Gunakan satu jari agar bidikan tetap presisi.',
    ],
  },
  bestScoreLabel: 'Skor Bidik',
};
