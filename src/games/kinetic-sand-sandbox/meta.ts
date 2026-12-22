import type { GameMeta } from '../../registry/types';

export const meta: GameMeta = {
  id: 52,
  slug: 'kinetic-sand-sandbox',
  title: 'Falling Sand Sandbox',
  tagline: 'Simulasi partikel seluler 160x120 dengan 10 elemen dan reaksi kimia nyata.',
  category: 'physics',
  duration: 'endless',
  immersive: false,
  supportsSaveExport: false,
  keywords: ['pasir', 'sand', 'falling sand', 'fisika', 'partikel', 'api', 'air', 'sandbox'],
  controls: {
    desktop: [
      'Pilih material lalu klik & seret di kanvas untuk menaburkan partikel.',
      'Coba reaksi: Api + Mesiu, Air + Api, Asam + Batu, Air + Tanaman.',
    ],
    mobile: [
      'Geser jari langsung di kanvas untuk melukis partikel.',
      'Atur ukuran kuas 1–7 dan tekan Info Reaksi untuk melihat daftar kombinasi.',
    ],
  },
  bestScoreLabel: 'Partikel Aktif',
};
