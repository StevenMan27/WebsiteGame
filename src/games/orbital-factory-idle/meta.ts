import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 61,
  slug: 'orbital-factory-idle',
  title: 'Orbital Factory & Dyson Swarm',
  tagline: 'Bangun rantai otomasi 5 era dari koloni Bulan hingga Matrioshka Brain lengkap dengan Prestige & Save Slot.',
  category: 'marathon',
  duration: 'marathon',
  immersive: false,
  supportsSaveExport: true,
  keywords: ['idle', 'tycoon', 'pabrik', 'dyson', 'orbital', 'antariksa', 'otomasi', 'marathon'],
  controls: {
    desktop: [
      'Gunakan tab Pabrik, Riset, Achievement, dan Prestige untuk mengelola 24 mesin dan 12 resource.',
      'Manfaatkan tombol Save di header untuk ekspor/impor kode Base64 ber-checksum.',
    ],
    mobile: [
      'Ketuk tombol produksi manual atau beli mesin secara bertahap dengan pilihan x1/x10/Max.',
      'Progres tersimpan otomatis setiap 10 detik termasuk perhitungan offline hingga 24 jam.',
    ],
  },
  bestScoreLabel: 'Era Tertinggi',
};
