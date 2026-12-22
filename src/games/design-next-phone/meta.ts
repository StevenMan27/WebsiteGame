import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 28,
  slug: 'design-next-phone',
  title: 'Design the Next Phone',
  tagline: 'Rakit ponsel impian dari 24 komponen absurd lalu luncurkan di panggung Keynote.',
  category: 'experiment',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['hp', 'phone', 'ponsel', 'desain', 'keynote', 'kamera', 'gadget', 'kreatif'],
  controls: {
    desktop: [
      'Pilih warna dan ukuran bodi, balik Depan/Belakang, lalu klik komponen untuk memasang.',
      'Seret komponen langsung di atas ponsel, tekan Undo atau Hapus bila ingin merapikan.',
    ],
    mobile: [
      'Ketuk komponen untuk menambahkan ke ponsel, lalu seret posisinya dengan jari.',
      'Tekan Keynote Launch setelah minimal 1 komponen terpasang.',
    ],
  },
  bestScoreLabel: 'Harga Launch',
};
