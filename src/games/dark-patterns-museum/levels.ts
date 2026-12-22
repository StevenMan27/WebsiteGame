export interface DarkPatternLevel {
  readonly id: number;
  readonly patternName: string;
  readonly goal: string;
  readonly education: string;
  readonly tip: string;
}

export const DARK_PATTERN_LEVELS: readonly DarkPatternLevel[] = [
  {
    id: 1,
    patternName: 'Decoy Close Buttons (Roach Motel)',
    goal: 'Tutup pop-up promo ini tanpa memicu jebakan iklan.',
    education: 'Iklan palsu sering menempatkan beberapa tombol "X" yang membuka halaman promo, sementara tombol tutup asli dibuat kecil dan samar.',
    tip: 'Perhatikan sudut paling kanan atas dan cari ikon tutup tanpa latar mencolok.',
  },
  {
    id: 2,
    patternName: 'Privacy Zuckering (Cookie Maze)',
    goal: 'Tolak semua cookie pelacak agar privasi Anda aman.',
    education: 'Banyak situs menonjolkan tombol "Terima Semua", sedangkan opsi menolak disembunyikan beberapa klik di dalam sub-menu.',
    tip: 'Selalu buka tab pengaturan lanjutan sebelum menyetujui spanduk cookie.',
  },
  {
    id: 3,
    patternName: 'Visual Misdirection',
    goal: 'Batalkan perpanjangan langganan berbayar ini.',
    education: 'Desainer manipulatif membalik konvensi warna (opsi batal dibuat abu-abu pudar, opsi bayar dibuat besar dan cerah).',
    tip: 'Baca teks tombol, jangan hanya bereaksi pada warna atau ukuran tombol.',
  },
  {
    id: 4,
    patternName: 'Pre-Selected Sneak into Basket',
    goal: 'Lanjutkan checkout tanpa satu pun add-on berbayar.',
    education: 'Centang pra-pilih diam-diam menambahkan asuransi, donasi, atau paket tambahan ke total tagihan pengguna.',
    tip: 'Periksa setiap kotak centang sebelum menekan tombol bayar.',
  },
  {
    id: 5,
    patternName: 'Fake Urgency Countdown',
    goal: 'Lewati penawaran ini dengan tenang meski timer berjalan.',
    education: 'Penghitung waktu mundur palsu menciptakan kepanikan (FOMO), padahal timer akan reset otomatis saat menyentuh nol.',
    tip: 'Abaikan timer yang mengulang dan ambil keputusan berdasarkan kebutuhan nyata.',
  },
  {
    id: 6,
    patternName: 'Low-Contrast Escape Hatch',
    goal: 'Keluar dari tawaran newsletter tanpa mendaftar.',
    education: 'Link penolakan sengaja dibuat tipis dengan kontras sangat rendah agar pengguna menyerah dan menekan tombol utama.',
    tip: 'Pindai area di bawah tombol besar untuk menemukan teks tautan penolakan.',
  },
  {
    id: 7,
    patternName: 'Confirmshaming',
    goal: 'Tolak diskon 10% meskipun pilihan menolak terdengar menyindir.',
    education: 'Bahasa bernada menyalahkan atau merendahkan dipakai untuk membuat pengguna malu saat menolak penawaran.',
    tip: 'Fokus pada maksud aksinya, bukan nada emosional pada label tombol.',
  },
  {
    id: 8,
    patternName: 'Bait & Switch Button Swap',
    goal: 'Tekan tombol "Batal" yang sebenarnya (tombol akan bertukar 1x!).',
    education: 'Antarmuka mengubah posisi tombol tepat saat pengguna hampir mengetuk sehingga klik mendarat di aksi yang salah.',
    tip: 'Tunggu sejenak setelah halaman atau tombol bergeser sebelum mengetuk kedua kali.',
  },
  {
    id: 9,
    patternName: 'Forced Scrolling Terms',
    goal: 'Gulir Syarat & Ketentuan hingga dasar agar opsi "Lanjutkan Aman" aktif.',
    education: 'Sebagian formulir menyembunyikan tombol penolakan atau pengaturan privasi di akhir kotak teks panjang.',
    tip: 'Pastikan membaca poin penting di bagian akhir sebelum melanjutkan.',
  },
  {
    id: 10,
    patternName: 'Hidden Free Tier',
    goal: 'Pilih paket Gratis (Rp 0) yang disembunyikan dari layar utama.',
    education: 'Halaman harga sering menonjolkan 3 paket berbayar dan menyembunyikan tier gratis dalam teks kecil atau accordion.',
    tip: 'Periksa catatan kaki atau tombol lipat di bawah kartu harga utama.',
  },
];

export const PRECHECKED_ADDONS = [
  'Asuransi pengiriman ekstra',
  'Perpanjangan garansi 3 tahun',
  'Langganan majalah digital',
  'Dukungan prioritas VIP',
  'Perlindungan layar tahunan',
  'Buletin promo harian via SMS',
] as const;

export function calculateResistanceScore(trapsTriggered: number): number {
  return Math.max(10, Math.min(100, 100 - trapsTriggered * 9));
}

export function getResistanceTitle(score: number): string {
  if (score === 100) return 'Kebal Manipulasi Sempurna';
  if (score >= 82) return 'Pengguna Kritis & Waspada';
  if (score >= 60) return 'Cukup Teliti';
  return 'Perlu Lebih Waspada terhadap UX';
}
