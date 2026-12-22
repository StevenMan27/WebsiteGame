export type CosmosVisual = 'present' | 'galaxies' | 'merger' | 'redgiant' | 'dwarfs' | 'blackhole' | 'hawking' | 'heatdeath';

export interface CosmicEra {
  id: number;
  log10Years: number;
  yearLabel: string;
  title: string;
  desc: string;
  visual: CosmosVisual;
}

export const COSMIC_ERAS: readonly CosmicEra[] = [
  { id: 1, log10Years: 0, yearLabel: '2026 M', title: 'Hari Ini', desc: 'Peradaban manusia menatap langit penuh galaksi yang masih aktif membentuk bintang.', visual: 'present' },
  { id: 2, log10Years: 3, yearLabel: '1.000 Tahun', title: 'Pergeseran Bintang Langit', desc: 'Rasi bintang familiar mulai tampak berubah bentuk akibat gerak diri bintang.', visual: 'present' },
  { id: 3, log10Years: 4, yearLabel: '10.000 Tahun', title: 'Supernova Betelgeuse (Potensi)', desc: 'Ledakan bintang raksasa merah berpotensi menyala seterang bulan purnama.', visual: 'present' },
  { id: 4, log10Years: 5, yearLabel: '100.000 Tahun', title: 'Pembalikan Kutub Magnet', desc: 'Kompas Bumi kembali menukar utara dan selatan secara alami.', visual: 'present' },
  { id: 5, log10Years: 6, yearLabel: '1 Juta Tahun', title: 'Jejak Erosi Total', desc: 'Seluruh monumen batu dan kaca di Bumi mulai terkikis oleh cuaca & tektonik.', visual: 'present' },
  { id: 6, log10Years: 7, yearLabel: '10 Juta Tahun', title: 'Cincin Baru Saturnus?', desc: 'Sebagian bulan es tata surya perlahan terpecah gaya pasang surut planet.', visual: 'galaxies' },
  { id: 7, log10Years: 8, yearLabel: '100 Juta Tahun', title: 'Cincin Saturnus Memudar', desc: 'Partikel es yang ikonik mulai jatuh habis ke atmosfer Saturnus.', visual: 'galaxies' },
  { id: 8, log10Years: 8.7, yearLabel: '500 Juta Tahun', title: 'Bumi Makin Panas', desc: 'Luminositas Matahari meningkat perlahan hingga mempersempit zona layak huni.', visual: 'redgiant' },
  { id: 9, log10Years: 9, yearLabel: '1 Miliar Tahun', title: 'Penguapan Samudra Awal', desc: 'Energi surya meningkat sekitar 10%, membuat suhu permukaan melonjak drastis.', visual: 'redgiant' },
  { id: 10, log10Years: 9.65, yearLabel: '4,5 Miliar Tahun', title: 'Tabrakan Bima Sakti–Andromeda', desc: 'Dua galaksi spiral raksasa bergabung membentuk galaksi elips Milkomeda.', visual: 'merger' },
  { id: 11, log10Years: 9.73, yearLabel: '5,4 Miliar Tahun', title: 'Matahari Raksasa Merah', desc: 'Inti hidrogen habis; Matahari mengembang menelan Merkurius dan Venus.', visual: 'redgiant' },
  { id: 12, log10Years: 9.9, yearLabel: '8 Miliar Tahun', title: 'Katai Putih Matahari', desc: 'Lapisan luar lepas menjadi nebula planeter, menyisakan inti karbon seukuran Bumi.', visual: 'dwarfs' },
  { id: 13, log10Years: 11, yearLabel: '10^11 Tahun', title: 'Langit Tanpa Galaksi Jauh', desc: 'Ekspansi dipercepat mendorong galaksi luar melampaui horizon cahaya kita.', visual: 'galaxies' },
  { id: 14, log10Years: 12, yearLabel: '10^12 Tahun', title: 'Sisa Akhir Pembentukan Bintang', desc: 'Cadangan gas hidrogen di hampir seluruh galaksi mulai menipis.', visual: 'dwarfs' },
  { id: 15, log10Years: 14, yearLabel: '10^14 Tahun', title: 'Akhir Era Bintang (Stelliferous)', desc: 'Katai merah terakhir meredup. Alam semesta resmi memasuki Era Degenerasi.', visual: 'dwarfs' },
  { id: 16, log10Years: 15, yearLabel: '10^15 Tahun', title: 'Planet Terlepas dari Orbit', desc: 'Perjumpaan gravitasi antar bintang melempar planet ke ruang antarbintang.', visual: 'dwarfs' },
  { id: 17, log10Years: 19, yearLabel: '10^19 Tahun', title: 'Galaksi Menguap', desc: 'Sebagian besar sisa bintang terlempar keluar dari gugus galaksi.', visual: 'blackhole' },
  { id: 18, log10Years: 20, yearLabel: '10^20 Tahun', title: 'Peluruhan Orbit Gravitasi', desc: 'Gelombang gravitasi menarik sisa benda mendekati lubang hitam pusat.', visual: 'blackhole' },
  { id: 19, log10Years: 34, yearLabel: '10^34 Tahun', title: 'Kemungkinan Peluruhan Proton', desc: 'Jika teori tertentu benar, materi biasa mulai meluruh menjadi radiasi.', visual: 'blackhole' },
  { id: 20, log10Years: 40, yearLabel: '10^40 Tahun', title: 'Era Lubang Hitam', desc: 'Hanya lubang hitam dan foton berenergi rendah yang mendominasi kosmos.', visual: 'blackhole' },
  { id: 21, log10Years: 65, yearLabel: '10^65 Tahun', title: 'Radiasi Hawking Aktif', desc: 'Lubang hitam bermassa bintang mulai menyusut perlahan memancarkan foton.', visual: 'hawking' },
  { id: 22, log10Years: 78, yearLabel: '10^78 Tahun', title: 'Lubang Hitam Galaksi Menyusut', desc: 'Kilau redup terakhir kosmos muncul dari tepi horizon peristiwa.', visual: 'hawking' },
  { id: 23, log10Years: 92, yearLabel: '10^92 Tahun', title: 'Penguapan Supermasif', desc: 'Lubang hitam raksasa mulai memasuki fase akhir eksistensinya.', visual: 'hawking' },
  { id: 24, log10Years: 99, yearLabel: '10^99 Tahun', title: 'Ledakan Terakhir', desc: 'Lubang hitam supermasif terakhir menguap habis menjadi cahaya dingin.', visual: 'hawking' },
  { id: 25, log10Years: 100, yearLabel: '10^100 Tahun', title: 'Heat Death (Entropi Maksimal)', desc: 'Suhu seluruh kosmos seragam dan dingin. Tidak ada lagi perubahan atau waktu bermakna.', visual: 'heatdeath' },
];
