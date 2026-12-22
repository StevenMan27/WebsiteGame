import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 63,
  slug: 'micro-civilization-era',
  title: 'Micro Civilization: Stone to Stars',
  tagline: 'Bangun kota 14×14 berbioma melintasi 8 Era dari Zaman Batu hingga peluncuran Kapal Koloni Antarbintang.',
  category: 'marathon',
  duration: 'marathon',
  immersive: false,
  supportsSaveExport: true,
  keywords: ['peradaban', 'civilization', 'kota', 'city builder', 'strategi', 'era', 'tech tree', 'marathon'],
  controls: {
    desktop: [
      'Pilih bangunan lalu klik petak 14×14 untuk membangun; manfaatkan bonus kedekatan Sungai, Gunung, dan Universitas.',
      'Atur tempo Pause/1x/2x/5x, buka Pohon Teknologi, dan gunakan Save di header untuk ekspor/impor Base64.',
    ],
    mobile: [
      'Ketuk petak peta untuk memilih atau membangun struktur sesuai bioma yang disorot.',
      'Progres tersimpan otomatis setiap 15 detik serta setiap selesai membangun atau riset.',
    ],
  },
  bestScoreLabel: 'Era Tertinggi',
};
