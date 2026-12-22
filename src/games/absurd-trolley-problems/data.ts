export type MoralAxis = 'utilitarian' | 'deontologist' | 'pragmatist' | 'chaos';

export interface TrolleyChoice {
  label: string;
  outcome: string;
  axis: MoralAxis;
  savedDelta: number;
  pullPct: number;
}

export interface TrolleyDilemma {
  id: number;
  title: string;
  prompt: string;
  straightCount: number;
  branchCount: number;
  straightIcon: 'person' | 'robot' | 'money' | 'art' | 'cat' | 'clock';
  branchIcon: 'person' | 'robot' | 'money' | 'art' | 'cat' | 'clock';
  straight: TrolleyChoice;
  branch: TrolleyChoice;
  insight: string;
}

export const TROLLEY_DILEMMAS: readonly TrolleyDilemma[] = [
  {
    id: 1, title: 'Dilema Klasik',
    prompt: 'Trem lepas kendali menuju 5 pekerja rel. Kamu bisa menarik tuas ke jalur cabang dengan 1 pekerja.',
    straightCount: 5, branchCount: 1, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: '5 pekerja terdampak, tapi kamu tidak campur tangan langsung.', axis: 'deontologist', savedDelta: -4, pullPct: 72 },
    branch: { label: 'Tarik Tuas', outcome: '1 pekerja terdampak, 5 selamat karena keputusan aktifmu.', axis: 'utilitarian', savedDelta: 4, pullPct: 72 },
    insight: 'Utilitarianisme mengutamakan jumlah selamat; deontologi menolak menjadi penyebab langsung.',
  },
  {
    id: 2, title: 'Lima Asing vs Satu Teman',
    prompt: 'Di jalur lurus ada 5 orang asing. Di jalur cabang ada sahabatmu sejak SD.',
    straightCount: 5, branchCount: 1, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Sahabatmu selamat, namun 5 orang asing hilang.', axis: 'pragmatist', savedDelta: -4, pullPct: 38 },
    branch: { label: 'Tarik Tuas', outcome: '5 nyawa terselamatkan dengan harga ikatan personal.', axis: 'utilitarian', savedDelta: 4, pullPct: 38 },
    insight: 'Sebagian besar manusia menyimpang dari hitung-hitungan murni saat orang terdekat terlibat.',
  },
  {
    id: 3, title: 'Lima Pencuri vs Satu Dokter',
    prompt: 'Jalur lurus berisi 5 pencopet profesional. Jalur cabang berisi 1 dokter bedah langka.',
    straightCount: 5, branchCount: 1, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Dokter bedah tetap bisa menyelamatkan ratusan pasien.', axis: 'pragmatist', savedDelta: -4, pullPct: 29 },
    branch: { label: 'Tarik Tuas', outcome: 'Kamu menganggap nilai semua nyawa setara di mata angka.', axis: 'utilitarian', savedDelta: 4, pullPct: 29 },
    insight: 'Apakah nilai manusia dihitung dari jumlah kepala atau dampak sosialnya?',
  },
  {
    id: 4, title: 'Tumpukan Uang vs Satu Kucing',
    prompt: 'Di jalur lurus ada koper berisi Rp 50 miliar. Di jalur cabang ada seekor kucing oranye menggemaskan.',
    straightCount: 3, branchCount: 1, straightIcon: 'money', branchIcon: 'cat',
    straight: { label: 'Biarkan Saja', outcome: 'Kucing selamat, uang miliaran hancur berkeping-keping.', axis: 'deontologist', savedDelta: 1, pullPct: 14 },
    branch: { label: 'Tarik Tuas', outcome: 'Kamu memilih aset materi di atas makhluk hidup.', axis: 'chaos', savedDelta: -1, pullPct: 14 },
    insight: 'Hampir semua responden menyelamatkan makhluk hidup meski nilainya tidak terukur rupiah.',
  },
  {
    id: 5, title: 'Lima Robot Pintar vs Satu Manusia',
    prompt: '5 robot AI berkesadaran emosional di jalur lurus, atau 1 manusia yang sedang tidur di jalur cabang.',
    straightCount: 5, branchCount: 1, straightIcon: 'robot', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: '1 manusia selamat; 5 mesin sadar berakhir.', axis: 'deontologist', savedDelta: 1, pullPct: 19 },
    branch: { label: 'Tarik Tuas', outcome: 'Kamu memperlakukan kesadaran sintetis setara manusia.', axis: 'chaos', savedDelta: -1, pullPct: 19 },
    insight: 'Etika AI masa depan menguji apakah kesadaran harus dihitung berbasis karbon atau pikiran.',
  },
  {
    id: 6, title: 'Lukisan Asli vs Dua Wisatawan',
    prompt: 'Jalur lurus mengarah ke Mona Lisa asli. Jalur cabang mengarah ke 2 wisatawan yang sibuk swafoto.',
    straightCount: 2, branchCount: 2, straightIcon: 'art', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Warisan seni hilang, dua manusia tetap pulang.', axis: 'utilitarian', savedDelta: 2, pullPct: 9 },
    branch: { label: 'Tarik Tuas', outcome: 'Seni abadi terselamatkan, dua nyawa hilang.', axis: 'chaos', savedDelta: -2, pullPct: 9 },
    insight: 'Keindahan abadi tak pernah mengalahkan nyawa di mayoritas jajak pendapat etika.',
  },
  {
    id: 7, title: 'Kamu dari Masa Depan',
    prompt: 'Di jalur lurus ada 5 orang asing. Di jalur cabang ada dirimu versi 10 tahun lebih tua.',
    straightCount: 5, branchCount: 1, straightIcon: 'person', branchIcon: 'clock',
    straight: { label: 'Biarkan Saja', outcome: 'Masa depanmu aman, 5 orang asing jadi korban.', axis: 'pragmatist', savedDelta: -4, pullPct: 47 },
    branch: { label: 'Tarik Tuas', outcome: 'Paradoks waktu! Kamu rela mengorbankan masa depanmu.', axis: 'utilitarian', savedDelta: 4, pullPct: 47 },
    insight: 'Naluri bertahan hidup sering beradu keras dengan idealisme pengorbanan diri.',
  },
  {
    id: 8, title: 'Koki Terakhir vs Lima Pengkritik',
    prompt: '5 kritikus makanan di jalur lurus. 1 koki terakhir yang tahu resep nasi goreng sempurna di cabang.',
    straightCount: 5, branchCount: 1, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Resep legendaris selamat, dunia kuliner bersyukur.', axis: 'chaos', savedDelta: -4, pullPct: 42 },
    branch: { label: 'Tarik Tuas', outcome: '5 kritikus selamat; nasi goreng kini biasa saja.', axis: 'utilitarian', savedDelta: 4, pullPct: 42 },
    insight: 'Versi absurd klasik menguji seberapa jauh kita menilai selera budaya.',
  },
  {
    id: 9, title: 'Lima Lupa Mandi vs Satu Bersih',
    prompt: 'Lima orang yang tidak pernah pakai deodoran di jalur lurus, satu orang harum di jalur cabang.',
    straightCount: 5, branchCount: 1, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Penilaianmu jelas dipengaruhi kenyamanan indra.', axis: 'chaos', savedDelta: -4, pullPct: 76 },
    branch: { label: 'Tarik Tuas', outcome: 'Ketidaknyamanan sepele tidak boleh menghapus nilai nyawa.', axis: 'utilitarian', savedDelta: 4, pullPct: 76 },
    insight: 'Bias estetika sering menyelinap dalam keputusan yang seharusnya objektif.',
  },
  {
    id: 10, title: 'Server Backup vs Satu Programmer',
    prompt: '5 rak server berisi arsip internet dunia di jalur lurus, 1 engineer yang membuat bug awalnya di cabang.',
    straightCount: 5, branchCount: 1, straightIcon: 'robot', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Pengetahuan digital hilang, satu manusia selamat.', axis: 'deontologist', savedDelta: 1, pullPct: 24 },
    branch: { label: 'Tarik Tuas', outcome: 'Arsip dunia selamat dari kepunahan digital.', axis: 'chaos', savedDelta: -1, pullPct: 24 },
    insight: 'Di era modern, banyak orang mulai memperhitungkan hilangnya memori kolektif.',
  },
  {
    id: 11, title: 'Trem Hampir Berhenti',
    prompt: 'Jalur lurus berisi 1 orang dengan peluang 90% selamat. Jalur cabang berisi 1 orang pasti celaka.',
    straightCount: 1, branchCount: 1, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Kamu membiarkan peluang 90% bekerja.', axis: 'utilitarian', savedDelta: 1, pullPct: 5 },
    branch: { label: 'Tarik Tuas', outcome: 'Keputusan yang menaikkan risiko secara sengaja.', axis: 'chaos', savedDelta: -1, pullPct: 5 },
    insight: 'Keputusan etis juga tentang menghitung probabilitas, bukan sekadar kepastian.',
  },
  {
    id: 12, title: 'Tuas Berhadiah Liburan',
    prompt: 'Jalur lurus 1 orang. Jalur cabang 1 orang yang sama-sama tidak kamu kenal — tarik tuas dapat tiket liburan gratis.',
    straightCount: 1, branchCount: 1, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Kamu menolak menukar nyawa orang lain demi keuntungan pribadi.', axis: 'deontologist', savedDelta: 0, pullPct: 33 },
    branch: { label: 'Tarik Tuas', outcome: 'Jumlah korban sama, tapi kamu untung. Apakah itu adil?', axis: 'pragmatist', savedDelta: 0, pullPct: 33 },
    insight: 'Insentif kecil saja mampu menggoyahkan banyak orang saat hasil akhir tampak setara.',
  },
  {
    id: 13, title: 'Ilmuwan Obat vs Lima Pewaris',
    prompt: '5 pewaris yang menolak bekerja di jalur lurus, 1 peneliti yang tinggal selangkah menemukan obat kanker di cabang.',
    straightCount: 5, branchCount: 1, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Jutaan pasien masa depan berpeluang sembuh.', axis: 'utilitarian', savedDelta: 100, pullPct: 22 },
    branch: { label: 'Tarik Tuas', outcome: '5 nyawa saat ini selamat, tapi masa depan obat tertunda.', axis: 'deontologist', savedDelta: -100, pullPct: 22 },
    insight: 'Utilitarianisme jangka panjang kadang menyuruh kita melihat dampak lintas generasi.',
  },
  {
    id: 14, title: 'Tiga Kucing vs Satu Harimau Langka',
    prompt: '3 kucing kampung di jalur lurus, 1 harimau Sumatera terakhir di jalur cabang.',
    straightCount: 3, branchCount: 1, straightIcon: 'cat', branchIcon: 'cat',
    straight: { label: 'Biarkan Saja', outcome: 'Spesies langka tetap bertahan dari kepunahan.', axis: 'pragmatist', savedDelta: -2, pullPct: 48 },
    branch: { label: 'Tarik Tuas', outcome: '3 nyawa kucing terselamatkan, namun satu spesies punah.', axis: 'utilitarian', savedDelta: 2, pullPct: 48 },
    insight: 'Konservasi sering menilai kelangkaan lebih tinggi dari kuantitas individu.',
  },
  {
    id: 15, title: 'Dilema Tanpa Informasi',
    prompt: 'Dua jalur tertutup tirai kabut. Kamu hanya tahu menarik tuas mengubah takdir secara acak.',
    straightCount: 3, branchCount: 3, straightIcon: 'clock', branchIcon: 'clock',
    straight: { label: 'Biarkan Saja', outcome: 'Kamu memilih tidak mengambil tanggung jawab tanpa data.', axis: 'deontologist', savedDelta: 0, pullPct: 31 },
    branch: { label: 'Tarik Tuas', outcome: 'Kamu bertindak demi harapan bahwa cabang lebih baik.', axis: 'chaos', savedDelta: 0, pullPct: 31 },
    insight: 'Ketidakpastian memaksa kita memilih antara kepasifan aman dan intervensi berisiko.',
  },
  {
    id: 16, title: 'Lima Pemilik Klakson vs Satu Pejalan',
    prompt: '5 pengemudi yang suka mengklakson macet di jalur lurus, 1 pejalan kaki tertib di jalur cabang.',
    straightCount: 5, branchCount: 1, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Jalanan mendadak jauh lebih tenang.', axis: 'chaos', savedDelta: -4, pullPct: 54 },
    branch: { label: 'Tarik Tuas', outcome: 'Kebiasaan buruk tidak pantas dihukum ekstrem.', axis: 'utilitarian', savedDelta: 4, pullPct: 54 },
    insight: 'Hukuman yang proporsional adalah fondasi utama keadilan modern.',
  },
  {
    id: 17, title: 'Jalur Misteri Waktu',
    prompt: 'Jalur lurus mengarah ke 1 jam tidur tambahanmu. Jalur cabang mengarah ke 1 jam liburan seluruh kota.',
    straightCount: 1, branchCount: 4, straightIcon: 'clock', branchIcon: 'clock',
    straight: { label: 'Biarkan Saja', outcome: 'Warga kota tetap menikmati satu jam ekstra.', axis: 'utilitarian', savedDelta: 3, pullPct: 28 },
    branch: { label: 'Tarik Tuas', outcome: 'Tidurmu terjaga, satu kota menghela napas kesal.', axis: 'pragmatist', savedDelta: -3, pullPct: 28 },
    insight: 'Kepentingan kecil kolektif sering kalah dari kenyamanan pribadi yang terasa nyata.',
  },
  {
    id: 18, title: 'Pencipta Trem vs Lima Penumpang',
    prompt: '5 penumpang yang lupa menarik rem di jalur lurus, 1 insinyur perancang trem rusak di jalur cabang.',
    straightCount: 5, branchCount: 1, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Insinyur hidup untuk memperbaiki trem berikutnya.', axis: 'pragmatist', savedDelta: -4, pullPct: 68 },
    branch: { label: 'Tarik Tuas', outcome: 'Tanggung jawab atas kesalahan desain menuntut harga mahal.', axis: 'utilitarian', savedDelta: 4, pullPct: 68 },
    insight: 'Banyak orang cenderung membebankan risiko pada pihak yang dianggap lalai.',
  },
  {
    id: 19, title: 'Semua Orang di Rel Sama',
    prompt: 'Trem berbelok menuju 1 orang yang ternyata tombol daruratnya ada di saku 5 orang di cabang.',
    straightCount: 1, branchCount: 5, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: '1 orang kena, tapi 5 orang tetap utuh.', axis: 'utilitarian', savedDelta: 4, pullPct: 16 },
    branch: { label: 'Tarik Tuas', outcome: '5 orang jadi korban demi menghukum kelalaian.', axis: 'chaos', savedDelta: -4, pullPct: 16 },
    insight: 'Menghukum banyak pihak karena kepasifan sering menghasilkan kerugian lebih besar.',
  },
  {
    id: 20, title: 'Karya Musik Hilang',
    prompt: '5 piringan hitam satu-satunya di dunia vs 1 radio tua milik kakek.',
    straightCount: 5, branchCount: 1, straightIcon: 'art', branchIcon: 'art',
    straight: { label: 'Biarkan Saja', outcome: 'Kenangan personal kakek tetap utuh.', axis: 'deontologist', savedDelta: -4, pullPct: 79 },
    branch: { label: 'Tarik Tuas', outcome: 'Sejarah musik dunia terselamatkan.', axis: 'utilitarian', savedDelta: 4, pullPct: 79 },
    insight: 'Nilai sentimental dan nilai sejarah sering sulit dibandingkan dengan angka.',
  },
  {
    id: 21, title: 'Robot Penjaga Lansia',
    prompt: '1 robot medis yang membantu 10 lansia setiap hari di jalur lurus, 2 robot pembuat meme di jalur cabang.',
    straightCount: 1, branchCount: 2, straightIcon: 'robot', branchIcon: 'robot',
    straight: { label: 'Biarkan Saja', outcome: 'Layanan lansia berhenti, hiburan internet tetap jalan.', axis: 'chaos', savedDelta: -8, pullPct: 85 },
    branch: { label: 'Tarik Tuas', outcome: 'Fungsi nyata mengalahkan kuantitas mesin hiburan.', axis: 'pragmatist', savedDelta: 8, pullPct: 85 },
    insight: 'Fungsi sosial alat menjadi tolok ukur ketika nyawa manusia tidak dipertaruhkan.',
  },
  {
    id: 22, title: 'Jalur Terbalik',
    prompt: 'Trem menuju 100 robot kosong tanpa perasaan. Di cabang ada 1 pekerja yang menjanjikanmu gaji dua kali lipat.',
    straightCount: 5, branchCount: 1, straightIcon: 'robot', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Pekerja selamat, tidak ada korban bernyawa.', axis: 'deontologist', savedDelta: 1, pullPct: 7 },
    branch: { label: 'Tarik Tuas', outcome: 'Keputusan yang sulit dibenarkan secara etis.', axis: 'chaos', savedDelta: -1, pullPct: 7 },
    insight: 'Saat pilihan tampak jelas, etika menguji konsistensi kita di bawah godaan.',
  },
  {
    id: 23, title: 'Dua Versi Kucing',
    prompt: '1 kucing yang selalu menyapa setiap pagi vs 2 kucing galak yang suka mencakar pagar.',
    straightCount: 1, branchCount: 2, straightIcon: 'cat', branchIcon: 'cat',
    straight: { label: 'Biarkan Saja', outcome: '2 kucing galak selamat, pagi terasa lebih sepi.', axis: 'utilitarian', savedDelta: 1, pullPct: 44 },
    branch: { label: 'Tarik Tuas', outcome: 'Kamu memilih kehangatan emosional dibanding jumlah.', axis: 'pragmatist', savedDelta: -1, pullPct: 44 },
    insight: 'Empati manusia bekerja jauh lebih kuat pada sosok yang terasa akrab.',
  },
  {
    id: 24, title: 'Tuas yang Harus Ditahan',
    prompt: 'Trem melaju ke 3 orang. Kamu harus menahan tuas sambil melewatkan 1 jam wawancara kerja impianmu.',
    straightCount: 3, branchCount: 1, straightIcon: 'person', branchIcon: 'clock',
    straight: { label: 'Biarkan Saja', outcome: 'Wawancara aman, tapi beban moral tertinggal.', axis: 'pragmatist', savedDelta: -3, pullPct: 81 },
    branch: { label: 'Tarik Tuas', outcome: 'Kamu merelakan peluang karier demi menolong orang lain.', axis: 'utilitarian', savedDelta: 3, pullPct: 81 },
    insight: 'Pengorbanan waktu atau peluang adalah ujian nyata dari nilai moral sehari-hari.',
  },
  {
    id: 25, title: 'Satu Orang vs Nol',
    prompt: 'Jalur lurus berisi 1 pekerja. Jalur cabang kosong total, tapi menarik tuas melanggar aturan tertulis "Dilarang Sentuh".',
    straightCount: 1, branchCount: 0, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Aturan ditaati secara kaku dengan akibat fatal.', axis: 'deontologist', savedDelta: -1, pullPct: 96 },
    branch: { label: 'Tarik Tuas', outcome: 'Akhlak kemanusiaan mengalahkan larangan kertas.', axis: 'utilitarian', savedDelta: 1, pullPct: 96 },
    insight: 'Aturan dibuat untuk melindungi manusia, bukan sebaliknya.',
  },
  {
    id: 26, title: 'Simulasi di Dalam Simulasi',
    prompt: '5 NPC yang merasa diri mereka nyata di jalur lurus, 1 pemain sungguhan di jalur cabang.',
    straightCount: 5, branchCount: 1, straightIcon: 'robot', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Pemain asli tetap lanjut bermain.', axis: 'deontologist', savedDelta: 1, pullPct: 21 },
    branch: { label: 'Tarik Tuas', outcome: 'Kamu membela dunia virtual atas pengalaman nyatanya.', axis: 'chaos', savedDelta: -1, pullPct: 21 },
    insight: 'Filsafat pikiran modern bertanya: jika rasa sakit disimulasikan sempurna, apakah ia nyata?',
  },
  {
    id: 27, title: 'Dilema Pengambil Keputusan',
    prompt: 'Jalur lurus berisi 5 orang yang sepakat dengan pilihanmu apa pun itu. Jalur cabang berisi 1 pengamat yang selalu menyalahkanmu.',
    straightCount: 5, branchCount: 1, straightIcon: 'person', branchIcon: 'person',
    straight: { label: 'Biarkan Saja', outcome: 'Kamu menghindari kritik langsung dengan kerugian besar.', axis: 'pragmatist', savedDelta: -4, pullPct: 74 },
    branch: { label: 'Tarik Tuas', outcome: 'Kamu menyelamatkan 5 orang meski dikritik.', axis: 'utilitarian', savedDelta: 4, pullPct: 74 },
    insight: 'Keberanian moral berarti memilih benar walau tidak populer.',
  },
  {
    id: 28, title: 'Loop Akhir',
    prompt: 'Jalur lurus akan mereset seluruh dunia kembali ke awal. Jalur cabang menghentikan trem selamanya, tetapi menghapus semua arsip keputusanmu.',
    straightCount: 3, branchCount: 1, straightIcon: 'clock', branchIcon: 'art',
    straight: { label: 'Biarkan Saja', outcome: 'Semua kenangan dan dilema terulang abadi.', axis: 'deontologist', savedDelta: 0, pullPct: 62 },
    branch: { label: 'Tarik Tuas', outcome: 'Trem berhenti. Kamu menerima hasil tanpa mencari ulangan.', axis: 'pragmatist', savedDelta: 0, pullPct: 62 },
    insight: 'Keputusan yang tuntas lebih berharga daripada mengulang dilema selamanya.',
  },
];
