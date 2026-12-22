import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 19,
  slug: 'printing-money',
  title: 'Printing Money Visualizer',
  tagline: 'Bandingkan laju uang per detik dari UMR Jakarta hingga pendapatan NVIDIA dan APBN.',
  category: 'experiment',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: [
    'uang',
    'money',
    'cetak',
    'gaji',
    'umr',
    'miliarder',
    'nvidia',
    'visualisasi',
  ],
  controls: {
    desktop: [
      'Pilih salah satu dari 10 profil pendapatan di panel atas.',
      'Gunakan tombol Pause/Resume dan Reset untuk mengatur sesi simulasi.',
    ],
    mobile: [
      'Amati lembaran uang yang ditembakkan mesin cetak secara real-time.',
      'Pantau progress bar 10 barang pembanding dari kopi hingga pulau.',
    ],
  },
  bestScoreLabel: 'Maks Tercetak',
};
