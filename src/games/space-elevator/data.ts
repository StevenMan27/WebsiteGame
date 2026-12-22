export interface AltitudeStop {
  km: number;
  name: string;
  layer: string;
  fact: string;
}

export const MAX_ALTITUDE_KM = 100_000;

export const ALTITUDE_STOPS: readonly AltitudeStop[] = [
  { km: 0, name: 'Permukaan Laut', layer: 'Troposfer', fact: 'Titik keberangkatan kabin lift kaca di garis khatulistiwa.' },
  { km: 0.3, name: 'Menara Eiffel', layer: 'Troposfer', fact: 'Ikon besi Paris setinggi 330 meter.' },
  { km: 0.83, name: 'Burj Khalifa', layer: 'Troposfer', fact: 'Gedung tertinggi di dunia (828 m).' },
  { km: 1.5, name: 'Awan Kumulus', layer: 'Troposfer', fact: 'Awan putih berkapas terbentuk dari uap air naik.' },
  { km: 2.3, name: 'Ketinggian Bandung/Bogor Atas', layer: 'Troposfer', fact: 'Udara pegunungan terasa sejuk dan tipis.' },
  { km: 3.7, name: 'Puncak Semeru', layer: 'Troposfer', fact: 'Gunung berapi tertinggi di Pulau Jawa.' },
  { km: 4.8, name: 'Puncak Jaya (Carstensz)', layer: 'Troposfer', fact: 'Salju abadi tropis di Papua.' },
  { km: 5.5, name: 'Basecamp Everest', layer: 'Troposfer', fact: 'Setengah massa atmosfer berada di bawah ketinggian ini.' },
  { km: 7.0, name: 'Zona Kematian Pendaki', layer: 'Troposfer', fact: 'Oksigen terlalu tipis tanpa tabung bantu.' },
  { km: 8.85, name: 'Puncak Gunung Everest', layer: 'Troposfer', fact: 'Titik tertinggi di permukaan Bumi.' },
  { km: 10.5, name: 'Pesawat Komersial', layer: 'Troposfer', fact: 'Jet penumpang melaju di atas cuaca badai.' },
  { km: 12.0, name: 'Tropopause', layer: 'Stratosfer', fact: 'Batas antara troposfer dan stratosfer tenang.' },
  { km: 16.0, name: 'Awan Badai Tertinggi', layer: 'Stratosfer', fact: 'Puncak awan kumulonimbus tropis.' },
  { km: 20.0, name: 'Batas Armstrong', layer: 'Stratosfer', fact: 'Air mendidih pada suhu tubuh manusia tanpa tekanan.' },
  { km: 25.0, name: 'Lapisan Ozon Padat', layer: 'Stratosfer', fact: 'Perisai Bumi menyerap radiasi UV berbahaya.' },
  { km: 31.0, name: 'Balon Cuaca Stratosfer', layer: 'Stratosfer', fact: 'Membawa sensor atmosfer ke tepi langit biru.' },
  { km: 39.0, name: 'Lompatan Stratosfer (Baumgartner)', layer: 'Stratosfer', fact: 'Terjun bebas menembus kecepatan suara.' },
  { km: 50.0, name: 'Awal Mesosfer', layer: 'Mesosfer', fact: 'Suhu kembali turun tajam menuju -90°C.' },
  { km: 65.0, name: 'Jalur Meteor Awal', layer: 'Mesosfer', fact: 'Batuan angkasa mulai menyala terbakar gesekan udara.' },
  { km: 80.0, name: 'Awan Noctilucent', layer: 'Mesosfer', fact: 'Awan kristal es tertinggi yang berkilau saat senja.' },
  { km: 85.0, name: 'Awal Termosfer', layer: 'Termosfer', fact: 'Udara nyaris hampa namun partikel sangat berenergi.' },
  { km: 100.0, name: 'Garis Karman (Batas Luar Angkasa)', layer: 'Luar Angkasa', fact: 'Suara angin berhenti total. Selamat datang di ruang hampa!' },
  { km: 120.0, name: 'Aurora Borealis', layer: 'Termosfer', fact: 'Angin surya menabrak oksigen & nitrogen membentuk tirai cahaya.' },
  { km: 180.0, name: 'Orbit Sangat Rendah', layer: 'Termosfer', fact: 'Satelit eksperimental merasakan gesekan atmosfer tipis.' },
  { km: 250.0, name: 'Orbit Kapsul Merkurius/Vostok', layer: 'LEO', fact: 'Jejak sejarah penerbangan manusia pertama ke orbit.' },
  { km: 340.0, name: 'Stasiun Tiangong', layer: 'LEO', fact: 'Laboratorium orbital permanen di orbit Bumi rendah.' },
  { km: 408.0, name: 'Stasiun Luar Angkasa Internasional (ISS)', layer: 'LEO', fact: 'Melaju 27.600 km/jam mengelilingi Bumi 16 kali sehari.' },
  { km: 540.0, name: 'Teleskop Antariksa Hubble', layer: 'LEO', fact: 'Memotret galaksi miliaran tahun cahaya sejak 1990.' },
  { km: 550.0, name: 'Konstelasi Satelit Internet', layer: 'LEO', fact: 'Ribuan satelit komunikasi berlatensi rendah.' },
  { km: 780.0, name: 'Satelit Pengamat Bumi', layer: 'LEO', fact: 'Memetakan hutan, laut, dan iklim global.' },
  { km: 1200.0, name: 'Sabuk Radiasi Dalam (Awal)', layer: 'MEO', fact: 'Partikel bermuatan terperangkap medan magnet Bumi.' },
  { km: 2000.0, name: 'Batas Atas Orbit Rendah', layer: 'MEO', fact: 'Bumi mulai terlihat jelas melengkung di bawah.' },
  { km: 4000.0, name: 'Puncak Sabuk Van Allen Dalam', layer: 'MEO', fact: 'Area radiasi tinggi bagi perangkat elektronik.' },
  { km: 8000.0, name: 'Orbit Menengah Rendah', layer: 'MEO', fact: 'Cakrawala penuh samudra dan benua terlihat.' },
  { km: 12742.0, name: '1× Diameter Bumi', layer: 'MEO', fact: 'Anda berada sejauh satu bola Bumi penuh di atas permukaan!' },
  { km: 20200.0, name: 'Satelit GPS', layer: 'MEO', fact: 'Menyinkronkan waktu atom untuk navigasi seluruh dunia.' },
  { km: 26000.0, name: 'Sabuk Van Allen Luar', layer: 'MEO', fact: 'Dipenuhi elektron berenergi tinggi dari angin surya.' },
  { km: 35786.0, name: 'Orbit Geostasioner (GEO)', layer: 'GEO', fact: 'Periode orbit pas 24 jam — tampak diam di langit Bumi.' },
  { km: 42000.0, name: 'Titik Jangkar Lift Angkasa', layer: 'Hingga Puncak', fact: 'Secara teoretis pusat massa kabel lift berada di atas GEO.' },
  { km: 60000.0, name: 'Bumi Sebagai Kelereng Biru', layer: 'Antariksa Dalam', fact: 'Benua, badai, dan garis siang-malam tampak sangat tenang.' },
  { km: 80000.0, name: 'Seperlima Jarak ke Bulan', layer: 'Antariksa Dalam', fact: 'Bulan masih berjarak ~304.000 km di depan.' },
  { km: 100000.0, name: 'Puncak Lift Angkasa — 100.000 km', layer: 'Puncak', fact: 'Hampir 8× diameter Bumi. Pemandangan kosmik tak terlupakan!' },
];
