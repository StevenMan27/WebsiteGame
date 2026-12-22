import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 14,
  slug: 'peripheral-vision-radar',
  title: 'Peripheral Vision Radar',
  tagline: 'Tatap titik pusat + lalu tangkap arah dan simbol yang berkedip 220ms di sudut mata.',
  category: 'reflex',
  duration: 'quick',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'mata',
    'radar',
    'periferal',
    'vision',
    'fokus',
    'simbol',
    'penglihatan',
    'arah',
  ],
  controls: {
    desktop: [
      'Tatap tanda + di pusat radar, jangan menggeser fokus mata.',
      'Pilih arah kompas dan bentuk simbol setelah kilatan 220ms.',
    ],
    mobile: [
      'Ketuk tombol arah (8 kompas) dan simbol yang muncul di tepi radar.',
      'Selesaikan 15 ronde untuk membuka heatmap 8 arah.',
    ],
  },
  bestScoreLabel: 'Akurasi',
};
