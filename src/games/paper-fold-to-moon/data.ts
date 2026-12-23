import { METERS_PER_AU, METERS_PER_LIGHT_YEAR } from '../../engine/mathUtils';

export const BASE_THICKNESS_MM = 0.1;
export const MOON_FOLD = 42;
export const MAX_COSMIC_FOLD = 103;
export const MOON_DISTANCE_KM = 384_400;

export interface FoldMilestone {
  fold: number;
  name: string;
  fact: string;
  theme: 'paper' | 'room' | 'city' | 'sky' | 'space' | 'cosmic';
}

export function thicknessMmAtFold(fold: number): number {
  const safe = Math.max(0, Math.min(MAX_COSMIC_FOLD, Math.round(fold)));
  return BASE_THICKNESS_MM * Math.pow(2, safe);
}

export function formatThickness(mm: number): string {
  if (!Number.isFinite(mm) || mm <= 0) return '0 mm';
  if (mm < 10) return `${mm.toFixed(mm < 1 ? 1 : 2).replace(/\.?0+$/, '')} mm`;
  if (mm < 1000) return `${(mm / 10).toFixed(1).replace(/\.0$/, '')} cm`;
  const m = mm / 1000;
  if (m < 1000) return `${m.toFixed(m < 10 ? 2 : 1).replace(/\.?0+$/, '')} m`;
  const km = m / 1000;
  if (km < 1_000_000) {
    return `${km.toLocaleString('en-US', { maximumFractionDigits: km < 100 ? 1 : 0 })} km`;
  }
  if (m < METERS_PER_AU * 0.5) {
    return `${(km / 1_000_000).toFixed(2).replace(/\.?0+$/, '')} juta km`;
  }
  if (m < METERS_PER_LIGHT_YEAR * 0.25) {
    const au = m / METERS_PER_AU;
    return `${au < 1000 ? au.toFixed(2) : Math.round(au).toLocaleString('en-US')} AU`;
  }
  const ly = m / METERS_PER_LIGHT_YEAR;
  if (ly < 1_000_000) return `${ly.toLocaleString('en-US', { maximumFractionDigits: ly < 10 ? 2 : 0 })} LY`;
  if (ly < 1e9) return `${(ly / 1e6).toFixed(2)} juta LY`;
  return `${(ly / 1e9).toFixed(2)} miliar LY`;
}

export const FOLD_MILESTONES: readonly FoldMilestone[] = [
  { fold: 0, name: 'Selembar Kertas HVS', fact: 'Titik awal: ketebalan kertas standar 0,1 mm.', theme: 'paper' },
  { fold: 1, name: 'Dua Lapis Kertas', fact: 'Lipatan pertama baru terasa seperti kertas tipis berlapis.', theme: 'paper' },
  { fold: 2, name: 'Tebal Kuku Jari', fact: 'Sekitar 0,4 mm, sebanding dengan kuku manusia.', theme: 'paper' },
  { fold: 3, name: 'Kartu Nama Tebal', fact: 'Menembus 0,8 mm, mulai sulit ditekuk dengan tangan.', theme: 'paper' },
  { fold: 4, name: 'Koin Logam Tipis', fact: '1,6 mm, mendekati ketebalan koin standar.', theme: 'paper' },
  { fold: 5, name: 'Baterai Kancing', fact: '3,2 mm, kira-kira setebal dua koin bertumpuk.', theme: 'paper' },
  { fold: 6, name: 'Buku Saku Tipis', fact: '6,4 mm, mendekati tebal ponsel modern tanpa casing.', theme: 'room' },
  { fold: 7, name: 'Ponsel Pintar', fact: '1,28 cm. Inilah batas praktis lipatan kertas biasa dengan tangan!', theme: 'room' },
  { fold: 8, name: 'Pensil Kayu', fact: '2,56 cm, sekitar diameter dua jari berdempetan.', theme: 'room' },
  { fold: 9, name: 'Bola Golf', fact: '5,12 cm, sudah melebihi tinggi gelas espresso.', theme: 'room' },
  { fold: 10, name: 'Cangkir Kopi', fact: '10,24 cm. Lipatan ke-10 sudah melewati 10 cm!', theme: 'room' },
  { fold: 11, name: 'Botol Air Kecil', fact: '20,5 cm, hampir sepanjang penggaris sekolah.', theme: 'room' },
  { fold: 12, name: 'Bantal Tidur', fact: '41 cm, mulai setinggi kursi makan.', theme: 'room' },
  { fold: 13, name: 'Meja Kerja', fact: '81,9 cm, melampaui tinggi pinggang orang dewasa.', theme: 'room' },
  { fold: 14, name: 'Manusia Dewasa', fact: '1,64 m, setinggi rata-rata tinggi badan orang dewasa.', theme: 'room' },
  { fold: 15, name: 'Ring Basket', fact: '3,28 m, sudah sedikit di atas tinggi ring basket (3,05 m).', theme: 'city' },
  { fold: 16, name: 'Rumah 2 Lantai', fact: '6,55 m, melampaui atap rumah tinggal dua lantai.', theme: 'city' },
  { fold: 17, name: 'Pohon Beringin', fact: '13,1 m, setinggi gedung 4 lantai.', theme: 'city' },
  { fold: 18, name: 'Tiang Listrik Utama', fact: '26,2 m, setara panjang lapangan tenis.', theme: 'city' },
  { fold: 19, name: 'Candi Borobudur', fact: '52,4 m, melampaui tinggi puncak Borobudur (~35 m).', theme: 'city' },
  { fold: 20, name: 'Monumen Nasional', fact: '104,9 m, hampir menyamai puncak Monas (132 m).', theme: 'city' },
  { fold: 21, name: 'Gedung Pencakar Langit', fact: '209,7 m, dua kali panjang lapangan sepak bola.', theme: 'city' },
  { fold: 22, name: 'Menara Eiffel', fact: '419,4 m, melampaui tinggi Menara Eiffel (330 m).', theme: 'city' },
  { fold: 23, name: 'Burj Khalifa', fact: '838,9 m, melewati gedung tertinggi di dunia (828 m)!', theme: 'city' },
  { fold: 24, name: 'Bukit Tinggi', fact: '1,68 km, berada di atas lapisan awan rendah.', theme: 'sky' },
  { fold: 25, name: 'Gunung Semeru', fact: '3,36 km, mendekati puncak gunung tertinggi di Jawa.', theme: 'sky' },
  { fold: 26, name: 'Gunung Fuji +', fact: '6,71 km, hampir dua kali tinggi Gunung Fuji.', theme: 'sky' },
  { fold: 27, name: 'Gunung Everest', fact: '13,4 km, menembus puncak Everest (8,8 km) dan jalur pesawat!', theme: 'sky' },
  { fold: 28, name: 'Stratosfer Tengah', fact: '26,8 km, mendekati ketinggian balon cuaca riset.', theme: 'sky' },
  { fold: 29, name: 'Lapisan Ozon Atas', fact: '53,7 km, langit mulai berubah gelap kebiruan.', theme: 'sky' },
  { fold: 30, name: 'Garis Karman', fact: '107,4 km, resmi menembus batas luar angkasa (100 km)!', theme: 'space' },
  { fold: 31, name: 'Ketinggian Aurora', fact: '214,7 km, menembus zona cahaya kutub utara.', theme: 'space' },
  { fold: 32, name: 'Stasiun Antariksa ISS', fact: '429,5 km, melewati orbit ISS (~408 km)!', theme: 'space' },
  { fold: 33, name: 'Teleskop Hubble', fact: '859 km, jauh di atas orbit satelit observasi Bumi.', theme: 'space' },
  { fold: 34, name: 'Orbit Bumi Rendah Atas', fact: '1.718 km, seluas jarak Jakarta hingga Makassar.', theme: 'space' },
  { fold: 35, name: 'Radius Setengah Bumi', fact: '3.436 km, mendekati diameter Bulan (3.474 km)!', theme: 'space' },
  { fold: 36, name: 'Sabuk Van Allen Dalam', fact: '6.872 km, melewati radius planet Bumi (6.371 km).', theme: 'space' },
  { fold: 37, name: 'Diameter Bumi', fact: '13.744 km, melampaui seluruh diameter Bumi (12.742 km)!', theme: 'space' },
  { fold: 38, name: 'Orbit Satelit GPS', fact: '27.488 km, melewati ketinggian navigasi GPS (20.200 km).', theme: 'space' },
  { fold: 39, name: 'Orbit Geostasioner', fact: '54.976 km, di atas sabuk satelit telekomunikasi (35.786 km).', theme: 'space' },
  { fold: 40, name: 'Sepertiga Jarak Bulan', fact: '109.951 km, hampir sepertiga perjalanan ke Bulan.', theme: 'space' },
  { fold: 41, name: 'Lebih dari Setengah Jalan', fact: '219.902 km, sudah 57% jarak Bumi ke Bulan.', theme: 'space' },
  { fold: 42, name: 'Mencapai Bulan!', fact: '439.805 km! Resmi melampaui jarak rata-rata ke Bulan (384.400 km)!', theme: 'space' },
];

export const COSMIC_MILESTONES: readonly FoldMilestone[] = [
  { fold: 44, name: 'Melampaui Orbit Bulan', fact: '1,76 juta km, lebih dari 4x jarak ke Bulan.', theme: 'cosmic' },
  { fold: 47, name: 'Jarak Titik Lagrange', fact: '14 juta km, jauh melampaui posisi Teleskop James Webb.', theme: 'cosmic' },
  { fold: 50, name: 'Melewati Orbit Venus', fact: '112 juta km, mendekati jarak Bumi ke Matahari (1 AU).', theme: 'cosmic' },
  { fold: 51, name: 'Bumi ke Matahari (1 AU)', fact: '225 juta km, melampaui jarak rata-rata 1 AU (~149,6 juta km)!', theme: 'cosmic' },
  { fold: 55, name: 'Orbit Jupiter', fact: '3,6 miliar km, mencapai wilayah planet gas raksasa.', theme: 'cosmic' },
  { fold: 56, name: 'Orbit Neptunus', fact: '7,2 miliar km, melintasi tepian planet terluar Tata Surya.', theme: 'cosmic' },
  { fold: 60, name: 'Luar Sabuk Kuiper', fact: '115 miliar km, melampaui jangkauan wahana Voyager 1.', theme: 'cosmic' },
  { fold: 67, name: 'Awan Oort Luar', fact: '1,57 tahun cahaya, keluar dari wilayah gravitasi dominan Matahari.', theme: 'cosmic' },
  { fold: 69, name: 'Proxima Centauri', fact: '6,28 LY, melampaui jarak ke bintang terdekat dari Matahari (4,24 LY)!', theme: 'cosmic' },
  { fold: 84, name: 'Diameter Bima Sakti', fact: '204.500 LY, melampaui lebar galaksi Bima Sakti (~105.700 LY)!', theme: 'cosmic' },
  { fold: 90, name: 'Melintasi Andromeda', fact: '13,1 juta LY, menembus jarak ke galaksi tetangga Andromeda.', theme: 'cosmic' },
  { fold: 103, name: 'Alam Semesta Teramati', fact: '107 miliar LY! Melampaui diameter alam semesta teramati (~93 miliar LY)!', theme: 'cosmic' },
];

export const DEFAULT_MILESTONE: FoldMilestone = {
  fold: 0,
  name: 'Selembar Kertas HVS',
  fact: 'Titik awal: ketebalan kertas standar 0,1 mm.',
  theme: 'paper',
};

export function getMilestoneForFold(fold: number): FoldMilestone {
  const safe = Math.max(0, Math.min(MAX_COSMIC_FOLD, Math.round(fold)));
  if (safe <= MOON_FOLD) {
    return FOLD_MILESTONES[safe] ?? DEFAULT_MILESTONE;
  }
  let best: FoldMilestone = FOLD_MILESTONES[MOON_FOLD] ?? DEFAULT_MILESTONE;
  for (const item of COSMIC_MILESTONES) {
    if (item.fold <= safe) best = item;
  }
  return best;
}
