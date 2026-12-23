export interface CosmicEra {
  id: number;
  name: string;
  shortName: string;
  startIndex: number;
  endIndex: number;
  accent: string;
}

export interface SpaceObject {
  id: number;
  key: string;
  name: string;
  eraId: number;
  sizeMeters: number;
  color: string;
  secondary: string;
  fact: string;
}

export const COSMIC_ERAS: readonly CosmicEra[] = [
  { id: 1, name: 'Era 1: Buatan Manusia & Asteroid', shortName: 'Manusia', startIndex: 0, endIndex: 8, accent: '#60A5FA' },
  { id: 2, name: 'Era 2: Bulan & Planet Kerdil', shortName: 'Bulan', startIndex: 9, endIndex: 13, accent: '#94A3B8' },
  { id: 3, name: 'Era 3: Planet Tata Surya', shortName: 'Planet', startIndex: 14, endIndex: 21, accent: '#3B82F6' },
  { id: 4, name: 'Era 4: Bintang', shortName: 'Bintang', startIndex: 22, endIndex: 30, accent: '#FBBF24' },
  { id: 5, name: 'Era 5: Bintang Raksasa & Orbit', shortName: 'Raksasa', startIndex: 31, endIndex: 37, accent: '#F97316' },
  { id: 6, name: 'Era 6: Lubang Hitam & Awan Oort', shortName: 'Oort', startIndex: 38, endIndex: 41, accent: '#93C5FD' },
  { id: 7, name: 'Era 7: Nebula & Galaksi', shortName: 'Galaksi', startIndex: 42, endIndex: 49, accent: '#F472B6' },
  { id: 8, name: 'Era 8: Gugus & Alam Semesta', shortName: 'Semesta', startIndex: 50, endIndex: 55, accent: '#60A5FA' },
];

type RawObj = readonly [key: string, name: string, eraId: number, sizeMeters: number, color: string, secondary: string, fact: string];

const RAW_OBJECTS: readonly RawObj[] = [
  ['astronaut', 'Astronaut', 1, 1.8, '#E2E8F0', '#3B82F6', 'Skala titik awal perjalanan kosmik kita: satu manusia lengkap dengan pakaian luar angkasa (1,8 m).'],
  ['voyager1', 'Voyager 1', 1, 3.7, '#CBD5E1', '#FACC15', 'Wahana antariksa terjauh buatan manusia (diameter antena utama 3,7 m) yang kini menembus ruang antarbintang.'],
  ['hubble', 'Teleskop Hubble', 1, 13.2, '#94A3B8', '#3B82F6', 'Observatorium orbit sepanjang bus sekolah (panjang 13,2 m) yang memotret galaksi berusia lebih dari 13 miliar tahun.'],
  ['iss', 'ISS (Stasiun Antariksa)', 1, 109, '#E2E8F0', '#60A5FA', 'Laboratorium terbesar di orbit Bumi rendah dengan rentang panel surya sepanjang lapangan sepak bola.'],
  ['bennu', 'Asteroid Bennu', 1, 490, '#64748B', '#334155', 'Asteroid karbon purba berbentuk berlian yang sampel tanahnya berhasil dibawa pulang oleh misi OSIRIS-REx.'],
  ['comet67p', 'Komet 67P', 1, 4e3, '#475569', '#94A3B8', 'Komet dua lobus yang menjadi lokasi pendaratan bersejarah modul Philae milik ESA pada 2014.'],
  ['halley', 'Komet Halley', 1, 1.1e4, '#64748B', '#BAE6FD', 'Komet periodik paling terkenal yang melintasi dekat Bumi setiap 75 hingga 76 tahun sekali.'],
  ['neutron', 'Bintang Neutron', 1, 2e4, '#38BDF8', '#E0F2FE', 'Inti bintang mati superpadat: satu sendok teh materinya di Bumi memiliki berat ratusan juta ton.'],
  ['phobos', 'Phobos', 1, 2.25e4, '#78716C', '#57534E', 'Satelit alami terbesar Mars yang mengorbit begitu dekat sehingga terbit di barat dan terbenam di timur.'],
  ['vesta', 'Vesta', 2, 5.25e5, '#9CA3AF', '#6B7280', 'Asteroid terbesar kedua di sabuk asteroid dengan kawah raksasa Rheasilvia di kutub selatannya.'],
  ['ceres', 'Ceres', 2, 9.4e5, '#A8A29E', '#78716C', 'Satu-satunya planet kerdil di Tata Surya bagian dalam yang menyimpan kantong air asin di bawah keraknya.'],
  ['pluto', 'Pluto', 2, 2.376e6, '#D6C3B3', '#7C2D12', 'Dunia es di Sabuk Kuiper dengan dataran nitrogen berbentuk hati bernama Tombaugh Regio.'],
  ['europa', 'Europa', 2, 3.121e6, '#E2E8F0', '#92400E', 'Bulan Jupiter berlapis es retak yang diyakini menyembunyikan samudra air cair hangat di bawahnya.'],
  ['moon', 'Bulan', 2, 3.474e6, '#CBD5E1', '#64748B', 'Satu-satunya satelit alami Bumi yang menstabilkan kemiringan sumbu planet dan mengatur pasang surut laut.'],
  ['mercury', 'Merkurius', 3, 4.879e6, '#9CA3AF', '#4B5563', 'Planet terkecil sekaligus terdekat dengan Matahari dengan inti besi sangat besar relatif terhadap ukurannya.'],
  ['titan', 'Titan', 3, 5.149e6, '#D97706', '#92400E', 'Bulan terbesar Saturnus yang lebih besar dari Merkurius serta memiliki atmosfer tebal dan danau metana cair.'],
  ['mars', 'Mars', 3, 6.779e6, '#DC2626', '#7F1D1D', 'Planet merah yang menampung Olympus Mons, gunung berapi tertinggi di Tata Surya setinggi 21,9 km.'],
  ['venus', 'Venus', 3, 1.2104e7, '#F59E0B', '#92400E', 'Kembaran ukuran Bumi yang terperangkap efek rumah kaca ekstrem dengan suhu permukaan 465°C.'],
  ['earth', 'Bumi', 3, 1.2742e7, '#2563EB', '#22C55E', 'Satu-satunya dunia yang diketahui memiliki lautan cair stabil, lempeng tektonik aktif, dan kehidupan.'],
  ['neptune', 'Neptunus', 3, 4.9244e7, '#1D4ED8', '#60A5FA', 'Raksasa es terjauh dari Matahari yang dilanda angin supersonik mencapai 2.100 km/jam.'],
  ['uranus', 'Uranus', 3, 5.0724e7, '#67E8F9', '#0891B2', 'Raksasa es biru pucat yang berotasi miring hampir 98 derajat seperti bola menggelinding di orbitnya.'],
  ['jupiter', 'Jupiter', 3, 1.3982e8, '#D97706', '#FDE68A', 'Planet terbesar Tata Surya: massanya lebih dari dua setengah kali gabungan seluruh planet lainnya.'],
  ['proxima', 'Proxima Centauri', 4, 2.1455e8, '#EF4444', '#FCA5A5', 'Bintang katai merah terdekat dari Matahari yang berjarak sekitar 4,24 tahun cahaya.'],
  ['saturn', 'Saturnus + Cincin', 4, 2.82e8, '#EAB308', '#FEF3C7', 'Bentang cincin es Saturnus lebih lebar dari diameter bintang Proxima Centauri, namun tebalnya hanya puluhan meter.'],
  ['sun', 'Matahari', 4, 1.3927e9, '#F59E0B', '#FEF08A', 'Bintang katai kuning yang memuat 99,86% massa seluruh Tata Surya dan sekitar 1,3 juta volume Bumi.'],
  ['sirius', 'Sirius A', 4, 2.38e9, '#DBEAFE', '#FFFFFF', 'Bintang paling terang di langit malam Bumi yang memancarkan cahaya 25 kali lebih terang daripada Matahari.'],
  ['pollux', 'Pollux', 4, 1.225e10, '#FB923C', '#FED7AA', 'Bintang raksasa jingga terdekat dari Tata Surya yang berukuran hampir 9 kali diameter Matahari.'],
  ['sgr_a', 'Sagittarius A*', 4, 2.4e10, '#020617', '#F97316', 'Lubang hitam supermasif di pusat galaksi Bima Sakti dengan massa sekitar 4,3 juta kali Matahari.'],
  ['arcturus', 'Arcturus', 4, 3.537e10, '#EA580C', '#FDBA74', 'Raksasa merah terang di rasi Boötes yang merupakan bintang paling bercahaya di belahan langit utara.'],
  ['aldebaran', 'Aldebaran', 4, 6.14e10, '#DC2626', '#FDBA74', 'Mata merah rasi Taurus yang volumenya sanggup menelan lebih dari 80.000 Matahari sekaligus.'],
  ['rigel', 'Rigel', 4, 1.099e11, '#38BDF8', '#E0F2FE', 'Superraksasa biru di rasi Orion dengan luminositas sekitar 120.000 kali lebih kuat daripada Matahari.'],
  ['earth_orbit', 'Orbit Bumi (2 AU)', 5, 2.992e11, '#60A5FA', '#FBBF24', 'Diameter lintasan tahunan Bumi mengelilingi Matahari, setara dua Satuan Astronomi (AU).'],
  ['pistol', 'Pistol Star', 5, 4.26e11, '#7DD3FC', '#FFFFFF', 'Salah satu bintang paling terang di Bima Sakti yang dikelilingi nebula gas hasil lontarannya sendiri.'],
  ['antares', 'Antares', 5, 9.46e11, '#B91C1C', '#FCA5A5', 'Superraksasa merah di rasi Scorpius; jika diletakkan di pusat Tata Surya, tepinya melampaui orbit Mars.'],
  ['betelgeuse', 'Betelgeuse', 5, 1.064e12, '#DC2626', '#F59E0B', 'Bintang tua raksasa di bahu Orion yang suatu hari akan meledak menjadi supernova terang terlihat di siang hari.'],
  ['vy_cma', 'VY Canis Majoris', 5, 1.976e12, '#991B1B', '#FB923C', 'Hiperraksasa merah ekstrem yang begitu besar sehingga cahaya butuh lebih dari 6 jam untuk mengelilinginya.'],
  ['uy_scuti', 'UY Scuti', 5, 2.376e12, '#B91C1C', '#FDE047', 'Salah satu bintang terbesar yang pernah diamati dengan radius melampaui orbit planet Jupiter.'],
  ['stephenson', 'Stephenson 2-18', 5, 2.99e12, '#7F1D1D', '#F97316', 'Kandidat bintang superraksasa merah terbesar yang diketahui; volumenya muat sekitar 10 miliar Matahari.'],
  ['neptune_orbit', 'Orbit Neptunus', 6, 9e12, '#2563EB', '#93C5FD', 'Bentang wilayah orbit kedelapan planet utama Tata Surya dari ujung ke ujung melintasi 60 AU.'],
  ['m87', 'M87*', 6, 3.8e13, '#020617', '#F59E0B', 'Lubang hitam supermasif pertama yang berhasil difoto langsung oleh kolaborasi Event Horizon Telescope.'],
  ['ton618', 'TON 618', 6, 3.9e14, '#020617', '#A855F7', 'Quasar hiper-masif berdaya 66 miliar massa Matahari dengan horizon peristiwa yang menelan seluruh orbit Neptunus.'],
  ['oort', 'Awan Oort', 6, 1.892e16, '#94A3B8', '#38BDF8', 'Cangkang es raksasa pembungkus terluar Tata Surya yang membentang sejauh dua tahun cahaya.'],
  ['ring_nebula', 'Nebula Cincin', 7, 2.46e16, '#2DD4BF', '#F43F5E', 'Cangkang gas bercahaya peninggalan bintang mirip Matahari yang telah menanggalkan lapisan luarnya.'],
  ['pillars', 'Pillars of Creation', 7, 4.73e16, '#0F766E', '#FBBF24', 'Menara debu dan gas dingin tempat bintang-bintang muda lahir di dalam jantung Nebula Elang.'],
  ['crab', 'Nebula Kepiting', 7, 1.041e17, '#38BDF8', '#FB7185', 'Sisa ledakan supernova yang disaksikan astronom dunia pada tahun 1054 dan masih terus mengembang.'],
  ['orion', 'Nebula Orion', 7, 2.271e17, '#EC4899', '#8B5CF6', 'Pabrik bintang terang terdekat yang bahkan dapat terlihat samar dengan mata telanjang di langit gelap.'],
  ['tarantula', 'Nebula Tarantula', 7, 1.703e19, '#F43F5E', '#38BDF8', 'Wilayah pembentuk bintang paling aktif di Grup Lokal yang berdiam di Awan Magellan Besar.'],
  ['smc', 'Small Magellanic Cloud', 7, 6.622e19, '#93C5FD', '#C084FC', 'Galaksi kerdil satelit Bima Sakti berisi ratusan juta bintang yang mengorbit dekat belahan langit selatan.'],
  ['milky_way', 'Bima Sakti', 7, 1.0e21, '#60A5FA', '#FDE68A', 'Galaksi spiral rumah kita yang menampung 100 hingga 400 miliar bintang dan miliaran planet.'],
  ['andromeda', 'Andromeda', 7, 2.081e21, '#C084FC', '#FDE68A', 'Galaksi spiral raksasa terdekat yang bergerak mendekati Bima Sakti dan akan bergabung sekitar 4,5 miliar tahun lagi.'],
  ['ic1101', 'IC 1101', 8, 3.784e22, '#FBBF24', '#F8FAFC', 'Galaksi elips superraksasa yang lebarnya hampir 40 kali diameter galaksi Bima Sakti kita.'],
  ['local_group', 'Grup Lokal', 8, 9.461e22, '#38BDF8', '#C084FC', 'Kumpulan lebih dari 80 galaksi yang terikat gravitasi bersama, didominasi Bima Sakti dan Andromeda.'],
  ['virgo', 'Virgo Supercluster', 8, 1.041e24, '#818CF8', '#22D3EE', 'Gugus super besar yang menaungi ribuan galaksi termasuk seluruh isi Grup Lokal di pinggirannya.'],
  ['laniakea', 'Laniakea Supercluster', 8, 4.92e24, '#22D3EE', '#F472B6', 'Rumah galaksi raksasa kita ("Surga Tak Terukur") berisi sekitar 100.000 galaksi yang mengalir ke Great Attractor.'],
  ['sloan', 'Sloan Great Wall', 8, 1.306e25, '#A78BFA', '#FDE68A', 'Filamen galaksi kolosal sepanjang 1,38 miliar tahun cahaya yang membentuk tulang punggung jaring kosmik.'],
  ['universe', 'Observable Universe', 8, 8.8e26, '#3B82F6', '#93C5FD', 'Batas terjauh cahaya yang sempat mencapai Bumi sejak Big Bang, lebih dari 4,88 × 10²⁶ kali tinggi Astronaut.'],
];

export const SPACE_OBJECTS: readonly SpaceObject[] = RAW_OBJECTS.map(
  ([key, name, eraId, sizeMeters, color, secondary, fact], idx) => ({
    id: idx + 1,
    key,
    name,
    eraId,
    sizeMeters,
    color,
    secondary,
    fact,
  }),
);
