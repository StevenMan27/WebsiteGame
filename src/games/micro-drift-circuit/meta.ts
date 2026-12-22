import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 53,
  slug: 'micro-drift-circuit',
  title: 'Micro Drift Circuit',
  tagline: 'Balapan drift top-down di 5 sirkuit (3 lap) lengkap dengan Ghost Car dari rekor terbaik.',
  category: 'physics',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['balap', 'drift', 'mobil', 'sirkuit', 'racing', 'ghost', 'lap', 'mobil balap'],
  controls: {
    desktop: [
      'Gunakan WASD atau tombol Panah untuk gas, rem/drift, dan setir.',
      'Lewati seluruh checkpoint secara berurutan untuk mencatat lap sah.',
    ],
    mobile: [
      'Gunakan tombol Kiri, Kanan, Gas, dan Rem/Drift di bagian bawah layar.',
      'Kejar bayangan Ghost Car dari catatan lap tercepat Anda.',
    ],
  },
  bestScoreLabel: 'Best Lap (dtk)',
};
