export type OceanZoneId = 'sunlight' | 'twilight' | 'midnight' | 'abyssal' | 'hadal';
export type CreatureShape = 'fish' | 'whale' | 'jelly' | 'squid' | 'shark' | 'angler' | 'sub' | 'crab' | 'ray';

export interface OceanZone {
  id: OceanZoneId;
  label: string;
  minM: number;
  maxM: number;
  color: string;
}

export interface SeaEntry {
  id: string;
  depthM: number;
  name: string;
  fact: string;
  shape: CreatureShape;
  color: string;
  side: 'left' | 'right';
}

export const MAX_DEPTH_M = 10924;

export const OCEAN_ZONES: readonly OceanZone[] = [
  { id: 'sunlight', label: 'Sunlight', minM: 0, maxM: 200, color: '#0284C7' },
  { id: 'twilight', label: 'Twilight', minM: 200, maxM: 1000, color: '#1E40AF' },
  { id: 'midnight', label: 'Midnight', minM: 1000, maxM: 4000, color: '#0F172A' },
  { id: 'abyssal', label: 'Abyssal', minM: 4000, maxM: 6000, color: '#060A14' },
  { id: 'hadal', label: 'Hadal', minM: 6000, maxM: 10924, color: '#02040A' },
];

export const SEA_ENTRIES: readonly SeaEntry[] = [
  { id: 's1', depthM: 10, name: 'Anjing Laut', fact: 'Mamalia lincah yang menyelam dekat pantai.', shape: 'fish', color: '#94A3B8', side: 'left' },
  { id: 's2', depthM: 25, name: 'Ikan Badut', fact: 'Hidup berdampingan dengan anemon beracun.', shape: 'fish', color: '#F97316', side: 'right' },
  { id: 's3', depthM: 40, name: 'Batas Scuba Rekreasi', fact: 'Kedalaman aman penyelam rekreasi standar.', shape: 'sub', color: '#FACC15', side: 'left' },
  { id: 's4', depthM: 65, name: 'Terumbu Karang Dalam', fact: 'Cahaya matahari mulai menyusut tajam.', shape: 'crab', color: '#EC4899', side: 'right' },
  { id: 's5', depthM: 90, name: 'Pari Manta', fact: 'Bentang siripnya dapat mencapai 7 meter.', shape: 'ray', color: '#1E293B', side: 'left' },
  { id: 's6', depthM: 120, name: 'Paus Orca', fact: 'Predator puncak cerdas yang berburu berkelompok.', shape: 'whale', color: '#0F172A', side: 'right' },
  { id: 's7', depthM: 160, name: 'Hiu Martil', fact: 'Bentuk kepala lebar memperluas deteksi medan listrik.', shape: 'shark', color: '#64748B', side: 'left' },
  { id: 's8', depthM: 200, name: 'Batas Zona Sunlight', fact: 'Fotosintesis nyaris berhenti di bawah titik ini.', shape: 'fish', color: '#38BDF8', side: 'right' },
  { id: 's9', depthM: 260, name: 'Ikan Tuna Sirip Biru', fact: 'Perenang cepat berdarah hangat parsial.', shape: 'fish', color: '#1D4ED8', side: 'left' },
  { id: 's10', depthM: 330, name: 'Paus Biru', fact: 'Hewan terbesar yang pernah hidup di Bumi.', shape: 'whale', color: '#2563EB', side: 'right' },
  { id: 's11', depthM: 400, name: 'Ikan Todak', fact: 'Memanfaatkan moncong panjang untuk membelah arus.', shape: 'shark', color: '#38BDF8', side: 'left' },
  { id: 's12', depthM: 480, name: 'Kepiting Laba-Laba Jepang', fact: 'Rentang kaki bisa mencapai 3,7 meter.', shape: 'crab', color: '#EA580C', side: 'right' },
  { id: 's13', depthM: 560, name: 'Hiu Berjumbai', fact: 'Fosil hidup dengan bentuk seperti belut purba.', shape: 'shark', color: '#475569', side: 'left' },
  { id: 's14', depthM: 640, name: 'Cumi-Cumi Vampir', fact: 'Memakan serpihan organik yang jatuh dari atas.', shape: 'squid', color: '#DC2626', side: 'right' },
  { id: 's15', depthM: 740, name: 'Ubur-Ubur Sisir', fact: 'Menampilkan pita cahaya bioluminesensi warna-warni.', shape: 'jelly', color: '#22D3EE', side: 'left' },
  { id: 's16', depthM: 830, name: 'Gedung Burj Khalifa (Setara)', fact: 'Tinggi gedung tertinggi dunia tertelan penuh di sini.', shape: 'sub', color: '#CBD5E1', side: 'right' },
  { id: 's17', depthM: 920, name: 'Ikan Lentera', fact: 'Membentuk sebagian besar biomassa laut tengah.', shape: 'angler', color: '#60A5FA', side: 'left' },
  { id: 's18', depthM: 1000, name: 'Awal Zona Midnight', fact: 'Kegelapan total; cahaya matahari benar-benar nol.', shape: 'jelly', color: '#A855F7', side: 'right' },
  { id: 's19', depthM: 1180, name: 'Penyu Belimbing', fact: 'Penyu terbesar dengan rekor selam ekstrem.', shape: 'ray', color: '#334155', side: 'left' },
  { id: 's20', depthM: 1350, name: 'Paus Sperma', fact: 'Menyelam dalam untuk memburu cumi-cumi raksasa.', shape: 'whale', color: '#475569', side: 'right' },
  { id: 's21', depthM: 1520, name: 'Cumi-Cumi Raksasa', fact: 'Matanya sebesar bola basket untuk menangkap kilatan redup.', shape: 'squid', color: '#EF4444', side: 'left' },
  { id: 's22', depthM: 1700, name: 'Ikan Fangtooth', fact: 'Bergigi taring paling proporsional besar di lautan.', shape: 'angler', color: '#94A3B8', side: 'right' },
  { id: 's23', depthM: 1880, name: 'Hiu Goblin', fact: 'Rahang dapat meluncur ke depan saat menyergap mangsa.', shape: 'shark', color: '#F472B6', side: 'left' },
  { id: 's24', depthM: 2050, name: 'Paus Paruh Cuvier', fact: 'Pemegang rekor menyelam mamalia terlama.', shape: 'whale', color: '#64748B', side: 'right' },
  { id: 's25', depthM: 2220, name: 'Ubur-Ubur Atolla', fact: 'Berkedip biru berputar seperti alarm saat terancam.', shape: 'jelly', color: '#38BDF8', side: 'left' },
  { id: 's26', depthM: 2400, name: 'Ikan Dragonfish Hitam', fact: 'Memancarkan cahaya merah tersembunyi untuk berburu.', shape: 'angler', color: '#1E293B', side: 'right' },
  { id: 's27', depthM: 2600, name: 'Cerobong Hidrotermal', fact: 'Air super panas kaya mineral menopang ekosistem tanpa surya.', shape: 'crab', color: '#F97316', side: 'left' },
  { id: 's28', depthM: 2800, name: 'Anglerfish Laut Dalam', fact: 'Lampu bioluminesensi memikat mangsa di kegelapan pekat.', shape: 'angler', color: '#FACC15', side: 'right' },
  { id: 's29', depthM: 3000, name: 'Gurita Dumbo', fact: 'Sirip telinga kecil membuatnya melayang lembut.', shape: 'jelly', color: '#FBBF24', side: 'left' },
  { id: 's30', depthM: 3200, name: 'Isopod Raksasa', fact: 'Krustasea pemakan bangkai seukuran sepatu.', shape: 'crab', color: '#CBD5E1', side: 'right' },
  { id: 's31', depthM: 3450, name: 'Ikan Barreleye', fact: 'Kepala transparan melindungi mata tabung hijau.', shape: 'fish', color: '#4ADE80', side: 'left' },
  { id: 's32', depthM: 3650, name: 'Ikan Pelikan (Gulper Eel)', fact: 'Rahang raksasa mampu menelan mangsa lebih besar.', shape: 'angler', color: '#334155', side: 'right' },
  { id: 's33', depthM: 3800, name: 'Bangkai RMS Titanic', fact: 'Beristirahat di dasar Atlantik Utara sejak 1912.', shape: 'sub', color: '#94A3B8', side: 'left' },
  { id: 's34', depthM: 4000, name: 'Awal Zona Abyssal', fact: 'Suhu mendekati titik beku dengan tekanan 401 ATM.', shape: 'jelly', color: '#60A5FA', side: 'right' },
  { id: 's35', depthM: 4250, name: 'Ubur-Ubur Hantu Raksasa', fact: 'Tentakel pita panjang dapat melebihi 10 meter.', shape: 'jelly', color: '#C084FC', side: 'left' },
  { id: 's36', depthM: 4500, name: 'Ikan Tripod', fact: 'Bertumpu pada tiga sirip panjang di lumpur abisal.', shape: 'fish', color: '#94A3B8', side: 'right' },
  { id: 's37', depthM: 4750, name: 'Ikan Grenadier', fact: 'Salah satu ikan bertulang paling melimpah di dasar laut.', shape: 'fish', color: '#64748B', side: 'left' },
  { id: 's38', depthM: 5000, name: 'Teripang Laut Dalam', fact: 'Menyaring nutrisi mikroskopis dari sedimen dasar.', shape: 'crab', color: '#EC4899', side: 'right' },
  { id: 's39', depthM: 5250, name: 'Ikan Viperfish', fact: 'Gigi tajam melengkung bak jarum kaca.', shape: 'angler', color: '#38BDF8', side: 'left' },
  { id: 's40', depthM: 5500, name: 'Cumi-Cumi Kaca', fact: 'Tubuh nyaris tembus pandang menghindari predator.', shape: 'squid', color: '#BAE6FD', side: 'right' },
  { id: 's41', depthM: 5750, name: 'Spons Kaca Abisal', fact: 'Struktur silika halus yang berusia ribuan tahun.', shape: 'jelly', color: '#E2E8F0', side: 'left' },
  { id: 's42', depthM: 6000, name: 'Awal Zona Hadal', fact: 'Dimulai di palung samudra tergelap di Bumi.', shape: 'sub', color: '#38BDF8', side: 'right' },
  { id: 's43', depthM: 6300, name: 'Udang Hadal', fact: 'Bertahan hidup pada tekanan lebih dari 630 ATM.', shape: 'crab', color: '#FB7185', side: 'left' },
  { id: 's44', depthM: 6600, name: 'Anemon Palung', fact: 'Menempel di dinding batu vertikal palung samudra.', shape: 'jelly', color: '#F472B6', side: 'right' },
  { id: 's45', depthM: 6900, name: 'Ikan Siput Palung', fact: 'Tubuh lunak tanpa gelembung renang tahan tekanan.', shape: 'fish', color: '#E2E8F0', side: 'left' },
  { id: 's46', depthM: 7250, name: 'Cacing Tabung Hadal', fact: 'Mengandalkan kemosintesis bakteri di dasar palung.', shape: 'squid', color: '#F87171', side: 'right' },
  { id: 's47', depthM: 7600, name: 'Amfipoda Palung', fact: 'Pembersih tangguh berukuran lebih besar di kedalaman.', shape: 'crab', color: '#FDBA74', side: 'left' },
  { id: 's48', depthM: 8000, name: 'Snailfish Mariana', fact: 'Ikan terdalam yang pernah terekam kamera aktif.', shape: 'fish', color: '#F8FAFC', side: 'right' },
  { id: 's49', depthM: 8400, name: 'Lapisan Sedimen Palung', fact: 'Materi organik turun perlahan berbulan-bulan dari atas.', shape: 'ray', color: '#64748B', side: 'left' },
  { id: 's50', depthM: 8848, name: 'Puncak Everest (Terbalik)', fact: 'Gunung tertinggi Bumi sepenuhnya tenggelam di sini.', shape: 'sub', color: '#FACC15', side: 'right' },
  { id: 's51', depthM: 9200, name: 'Zona Tekanan 920 ATM', fact: 'Setara ratusan mobil bertumpuk di atas telapak tangan.', shape: 'jelly', color: '#60A5FA', side: 'left' },
  { id: 's52', depthM: 9600, name: 'Mikroba Barofilik', fact: 'Bakteri ekstremofil yang justru butuh tekanan raksasa.', shape: 'jelly', color: '#4ADE80', side: 'right' },
  { id: 's53', depthM: 10000, name: 'Sepuluh Kilometer', fact: 'Hanya segelintir ekspedisi manusia pernah menyentuhnya.', shape: 'sub', color: '#38BDF8', side: 'left' },
  { id: 's54', depthM: 10400, name: 'Foraminifera Raksasa', fact: 'Organisme sel tunggal yang tahan hancur di palung.', shape: 'crab', color: '#FDE68A', side: 'right' },
  { id: 's55', depthM: 10700, name: 'Lantai Palung Mariana', fact: 'Tekanan melampaui 1.070 kali atmosfer permukaan.', shape: 'ray', color: '#475569', side: 'left' },
  { id: 's56', depthM: 10924, name: 'Challenger Deep — Trieste', fact: 'Titik terdalam samudra Bumi (1960). Selamat datang di dasar!', shape: 'sub', color: '#FACC15', side: 'right' },
];
