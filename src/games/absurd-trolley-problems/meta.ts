import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 26,
  slug: 'absurd-trolley-problems',
  title: 'Absurd Trolley Problems',
  tagline: 'Hadapi 28 dilema etika kereta absurd dan temukan profil moral Anda.',
  category: 'experiment',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['trolley', 'dilema', 'etika', 'moral', 'rel', 'kereta', 'absurd', 'pilihan'],
  controls: {
    desktop: [
      'Pilih Biarkan Saja (rel lurus) atau Tarik Tuas (rel cabang) di setiap dilema.',
      'Tombol dikunci sesaat selama trem meluncur melewati persimpangan.',
    ],
    mobile: [
      'Ketuk salah satu tombol keputusan tegas di bawah animasi rel.',
      'Unduh kartu profil moral PNG setelah menyelesaikan ke-28 level.',
    ],
  },
  bestScoreLabel: 'Level Selesai',
};
