import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 27,
  slug: 'spend-one-trillion',
  title: 'Spend Rp 1 Triliun',
  tagline: 'Habiskan Rp 1 Triliun atau $100 Miliar lewat 55 barang mewah dan unduh struk belanjanya.',
  category: 'experiment',
  duration: 'medium',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['belanja', 'spend', 'triliun', 'miliarder', 'uang', 'struk', 'beli', 'bill gates'],
  controls: {
    desktop: [
      'Gunakan tombol Beli, Jual, atau ketik jumlah langsung di tiap kartu barang.',
      'Beralih mata uang antara IDR (Rp 1T) dan USD ($100B), lalu unduh struk PNG.',
    ],
    mobile: [
      'Ketuk tombol Beli atau Jual untuk mengatur keranjang belanja.',
      'Gulir ke bawah untuk melihat struk belanja dan 10 badge pencapaian.',
    ],
  },
  bestScoreLabel: 'Persen Terpakai',
};
