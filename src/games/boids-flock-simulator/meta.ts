import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 47,
  slug: 'boids-flock-simulator',
  title: 'Boids Flock Simulator',
  tagline: 'Simulasi 60-250 agen Craig Reynolds dengan makanan, predator, dan rintangan interaktif.',
  category: 'sandbox',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['boids', 'burung', 'kawanan', 'flock', 'simulasi', 'ai', 'emergent', 'sandbox'],
  controls: {
    desktop: [
      'Pilih mode Makanan (tarik), Predator (usir), atau Rintangan (pasang batu).',
      'Geser slider Separation, Alignment, Cohesion, dan Jumlah Agen secara real-time.',
    ],
    mobile: [
      'Sentuh dan tahan layar untuk memandu kawanan atau memasang rintangan.',
      'Gunakan tombol Hapus Rintangan untuk membuka kembali arena.',
    ],
  },
  bestScoreLabel: 'Jumlah Agen',
};
