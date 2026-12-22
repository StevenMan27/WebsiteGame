# Blueprint Gelombang D: Game #61 s.d. #70 (10 Game Marathon)

Dokumen ini adalah rujukan tunggal saat membangun **10 Game Marathon (`#61` s.d. `#70`)**.

## Kontrak Wajib Seluruh Game Marathon
1. **Metadata:** Wajib `category: 'marathon'`, `duration: 'marathon'`, `supportsSaveExport: true`.
2. **Hardened Persistence (`saveManager.ts` + `security.ts`):**
   - Auto-save berkala (`10-15 detik` atau setiap transisi penting seperti naik lantai, ganti wave, ganti hari/musim, mendarat di sistem bintang) ke `pg70_save_<slug>` melalui `useStorage.ts`.
   - Terhubung penuh ke `SaveSlotModal.tsx` di `GameShell` untuk Export/Import kode Base64 ber-checksum (`<= 65536 byte`, anti-prototype-pollution `safeJsonParse()`, validasi `schemaVersion`, dan `clampFinite()` pada setiap field numerik).
3. **Anti-Softlock Design:** Setiap game wajib memiliki mekanisme pemulihan aman (auto-heal, derek darurat, peringatan dini sebelum musim berganti, denda ringan saat terdeteksi) sehingga progres panjang pemain tidak pernah hancur secara tidak adil.
4. **File Budget `< 300` Baris:** Pecah rapi menjadi `data.ts`, `*Engine.ts`, `*Canvas.tsx`, modal/tab terpisah, dan orkestrator `index.tsx`.

---

## #61 `orbital-factory-idle` — Orbital Factory & Dyson Swarm Tycoon
- **Metadata:** `category: 'marathon'`, `duration: 'marathon'`, `immersive: false`, `supportsSaveExport: true`.
- **Keywords:** `['idle', 'tycoon', 'pabrik', 'dyson', 'orbital', 'antariksa', 'otomasi', 'marathon']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[H]` (12 resource, 24 mesin, 45 riset, 36 achievement), `engine.ts[XH]` (ekonomi per detik, offline progress cap 24 jam, Prestige Dark Matter), `components/FactoryTabs.tsx[M]`, `components/DysonCanvas.tsx[H]`, `index.tsx[H]`.
- **Alur:** Berawal dari ekstraktor regolith di Bulan -> mengotomasi rantai produksi melintasi **5 Era** (`1. Koloni Bulan` -> `2. Sabuk Asteroid` -> `3. Cincin Orbital` -> `4. Dyson Swarm` -> `5. Matrioshka Brain`). Kelola 12 resource, keseimbangan pasokan **Listrik & Bottleneck** (jika daya kurang, efisiensi pabrik melambat secara transparan tanpa crash), buka 45 riset teknologi & 36 achievement, lakukan **Prestige Quantum Reset** untuk memperoleh **Dark Matter** pengali permanen, dan sambut pemain kembali dengan **Modal Offline Progress** (maksimum `24 jam` = `86.400s`).
- **Edge Cases & Save:** Format angka besar stabil hingga $10^{33}$ (`K, M, B, T, Qa, Qi, Sx, Sp, Oc, No, Dc`) via `mathUtils.ts`; `clampFinite` seluruh jumlah resource, level mesin, dan timestamp `lastTickAt` saat import save; auto-save setiap `10 detik`.
- **Animasi & Audio:** `DysonCanvas` merender Matahari yang secara visual makin dilingkupi ratusan satelit penangkap energi Dyson yang mengorbit 60 FPS; rolling numbers halus.
- **Banner SVG:** Matahari emas dikelilingi cincin satelit orbital berputar dengan panah aliran energi.

---

## #62 `abyssal-rogue-crawler` — Abyssal Dungeon 50-Floor Roguelike RPG
- **Metadata:** `category: 'marathon'`, `duration: 'marathon'`, `immersive: false`, `supportsSaveExport: true`.
- **Keywords:** `['roguelike', 'dungeon', 'rpg', 'crawler', 'boss', 'loot', 'turn-based', 'marathon']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[H]` (3 kelas: Ksatria, Pemburu, Penyihir; 25 musuh; 5 Boss Lantai 10/20/30/40/50; 40+ loot; 18 skill), `dungeonGen.ts[XH]` (BSP + Fog-of-War + BFS path verifier), `combat.ts[XH]`, `DungeonCanvas.tsx[H]`, `index.tsx[H]`.
- **Alur:** Mulai di **Hub Desa** (belanja Meta-Upgrade permanen menggunakan **Soul Shards** yang tetap disimpan saat gugur) -> masuk **50 Lantai Dungeon Prosedural Turn-Based** (gerak WASD/Panah/D-Pad HP, serang bump-to-attack + 4 slot Skill aktif + Potion). Temukan peti loot, Shrine pemulihan/berkah, Pedagang tiap 5 lantai, dan kalahkan **5 Boss Utama** (Lv.10, 20, 30, 40, 50) -> tamat membuka mode **Abyss+ Endless**.
- **Edge Cases & Save:** `dungeonGen.ts` **WAJIB** memverifikasi jalur antara posisi spawn pemain dan tangga turun melalui **BFS** (100% bebas lantai buntu); Fog-of-War radius pandang dinamis; auto-save otomatis setiap masuk lantai baru dan setiap selesai transaksi di Desa.
- **Animasi & Audio:** Cahaya obor berdenyut halus, animasi lunge serangan, **hit-stop 35ms + white hit-flash 60ms**, floating damage angka `CRIT!`, screen-shake saat Boss menyerang.
- **Banner SVG:** Lorong dungeon berkabut dengan ksatria pembawa obor hangat, peti emas, dan siluet naga gelap.

---

## #63 `micro-civilization-era` — Micro Civilization: Stone to Stars (8 Era)
- **Metadata:** `category: 'marathon'`, `duration: 'marathon'`, `immersive: false`, `supportsSaveExport: true`.
- **Keywords:** `['peradaban', 'civilization', 'kota', 'city builder', 'strategi', 'era', 'tech tree', 'marathon']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[H]` (28 bangunan, 45 teknologi, 25 event acak, 5 Wonder), `simEngine.ts[XH]`, `MapGridCanvas.tsx[H]`, `TechTreeModal.tsx[M]`, `index.tsx[H]`.
- **Alur:** Peta grid **`14x14`** berbioma (`Dataran`, `Sungai`, `Hutan`, `Gunung`, `Pantai`) dengan sistem **Adjacency Bonus nyata** (contoh: Ladang di tepi Sungai `+50%` pangan, Tambang di samping Gunung `+40%` bijih, Lab di dekat Universitas `+30%` riset). Kelola **8 Sumber Daya** melintasi **8 Era** (`Batu -> Perunggu -> Besi -> Abad Pertengahan -> Industri -> Modern -> Informasi -> Antariksa`), kirim ekspedisi, bangun **5 Keajaiban (Wonder)**, hingga meluncurkan **Kapal Koloni Antarbintang** sebagai kondisi kemenangan.
- **Edge Cases & Save:** Kontrol kecepatan `Pause / 1x / 2x / 5x`; kekurangan pangan atau listrik memicu **peringatan dini + penalti pertumbuhan terkendali tanpa instant-kill**; auto-save tiap `15 detik` dan setiap selesai membangun/riset.
- **Animasi & Audio:** Transisi visual bangunan naik era di `MapGridCanvas`, ikon panen melayang (`FloatingTextPool`), fanfare Web Audio saat menembus era baru.
- **Banner SVG:** Peta grid kota yang berevolusi dari kiri (tenda purba) menuju kanan (menara modern dan roket peluncur).

---

## #64 `bastion-tower-defense` — Bastion TD 50 Waves + Endless
- **Metadata:** `category: 'marathon'`, `duration: 'marathon'`, `immersive: false`, `supportsSaveExport: true`.
- **Keywords:** `['tower defense', 'td', 'menara', 'bastion', 'wave', 'strategi', 'tesla', 'marathon']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `maps.ts[M]` (4 peta unik berjalur waypoint), `towers.ts[M]` (6 menara x 3 tier upgrade), `enemies.ts[M]` (12 jenis musuh + 5 Boss), `tdEngine.ts[XH]`, `TdCanvas.tsx[H]`, `index.tsx[H]`.
- **Alur:** Pilih **4 Peta** + kesulitan **Normal / Veteran**. Bangun & tingkatkan **6 Menara** (`Panah`, `Meriam AoE`, `Es Slow`, `Tesla Rantai Petir`, `Sniper Jarak Jauh`, `Laser Berkelanjutan`) masing-masing hingga **Tier 3**, atur **Prioritas Bidik** (`Terdepan`, `Terkuat`, `Terdekat`, `Terlemah`), aktifkan **2 Skill Komandan** ber-cooldown (`Hujan Meteor`, `Overclock +60% Speed`), dan atur tempo `1x / 2x / Auto-Wave` menuju **Wave 50 & Endless**.
- **Edge Cases & Save:** Penempatan menara ramah HP menggunakan **2-tap presisi** (tap 1 = preview lingkaran jangkauan & biaya, tap 2 = konfirmasi bangun); auto-save otomatis setiap selesai 1 Wave agar aman melanjutkan sesi panjang.
- **Animasi & Audio:** Proyektil berekor cahaya, garis petir zig-zag dinamis antar musuh untuk Tesla, ledakan AoE + white hit-flash, partikel `MAX_PARTICLES = 150`.
- **Banner SVG:** Jalur benteng zig-zag dengan menara Tesla memancarkan rantai petir biru ke barisan musuh.

---

## #65 `arcane-deckbuilder-spire` — Arcane Spire 3-Act Deckbuilder
- **Metadata:** `category: 'marathon'`, `duration: 'marathon'`, `immersive: false`, `supportsSaveExport: true`.
- **Keywords:** `['deckbuilder', 'kartu', 'spire', 'roguelike', 'strategi', 'sihir', 'turn-based', 'marathon']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `cards.ts[H]` (65+ kartu unik + versi `Upgraded+`), `relics.ts[M]` (25 relik pasif), `enemies.ts[M]` (20 musuh + 3 Boss Act), `mapGen.ts[H]` (peta cabang 3 Act / 45 node), `battleEngine.ts[XH]`, `index.tsx[H]`.
- **Alur:** Pilih dek awal & tingkat **Ascension 1-10** -> navigasi **Peta Cabang 3 Act (total 45 node: Musuh, Elite, Api Unggun Heal/Upgrade, Toko, Event acak, Boss Act)**. Pertarungan turn-based dengan **3 Energi/giliran**, **5 kartu ditarik/giliran**, **Enemy Intent terlihat jelas** di atas musuh, dan efek status (`Block`, `Vulnerable`, `Weak`, `Poison`, `Strength`). Tiap menang pilih **1 dari 3 kartu hadiah** (atau lewati) + buka **Compendium Koleksi**.
- **Edge Cases & Save:** Auto-shuffle `Discard Pile -> Draw Pile` deterministik saat Draw habis; validasi status `Exhaust` & `Ethereal`; auto-save otomatis setiap berpindah node di peta.
- **Animasi & Audio:** Kipas kartu di tangan terangkat spring saat hover/tap, kartu meluncur ke target saat dimainkan, floating damage/block, screen-shake pada hantaman besar.
- **Banner SVG:** 3 kartu sihir berkilau membentuk kipas di depan siluet menara gelap berawan.

---

## #66 `galactic-merchant-odyssey` — Galactic Merchant Space Trading & Fleet
- **Metadata:** `category: 'marathon'`, `duration: 'marathon'`, `immersive: false`, `supportsSaveExport: true`.
- **Keywords:** `['dagang', 'merchant', 'galaksi', 'kapal', 'space', 'ekonomi', 'armada', 'marathon']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `galaxy.ts[M]` (20 sistem bintang + rute + 4 faksi), `ships.ts[M]` (8 kelas kapal s.d. Dreadnought + 15 modul), `economy.ts[XH]` (simulasi supply-demand 15 komoditas), `combat.ts[H]` (duel Bajak Laut turn/real-time taktis), `StarMapCanvas.tsx[H]`, `index.tsx[H]`.
- **Alur:** Jelajahi **20 Sistem Bintang** berjarak nyata; beli rendah & jual tinggi **15 komoditas** yang harganya berfluktuasi oleh supply-demand dan event sistem. Kelola **Bahan Bakar, Kapasitas Kargo, Reputasi 4 Faksi, & Kontrak Pengiriman**, hadapi pencegatan **Bajak Laut**, tingkatkan kapal bertahap dari Shuttle hingga **Dreadnought**, dan danai pembangunan **Stasiun Dagang Galaksi (5 tahap konstruksi masif)** untuk kemenangan utama.
- **Edge Cases & Save:** Fitur **Derek Darurat** otomatis jika bahan bakar habis di ruang hampa (menarik ke stasiun terdekat dengan biaya persentase kecil — zero softlock!); auto-save setiap kali mendarat di sistem bintang.
- **Animasi & Audio:** Animasi garis warp bintang saat melompat antar sistem, laser duel di panel tempur, indikator panah tren harga pasar.
- **Banner SVG:** Peta rasi bintang gelap terhubung rute perdagangan bercahaya mengalir dengan ikon kapal kargo.

---

## #67 `pixel-valley-sim` — Pixel Valley 4-Season Farming & Town Sim
- **Metadata:** `category: 'marathon'`, `duration: 'marathon'`, `immersive: false`, `supportsSaveExport: true`.
- **Keywords:** `['farming', 'kebun', 'panen', 'desa', 'stardew', 'mancing', 'musim', 'marathon']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `data.ts[H]` (24 benih 4 musim, 4 ternak, 16 ikan, 40 koleksi museum, 6 NPC / 18 quest), `farmEngine.ts[XH]`, `FarmCanvas.tsx[H]`, `FishingMiniGame.tsx[M]`, `index.tsx[H]`.
- **Alur:** Kelola kebun **`12x10`** melintasi **4 Musim x 28 Hari** (`Semi`, `Panas`, `Gugur`, `Dingin`) dengan siklus harian (`Cangkul`, `Tanam`, `Siram`, `Cuaca Hujan otomatis menyiram`, `Panen`, `Tidur lanjut hari`). Bangun **Kandang Ternak**, mainkan **`FishingMiniGame`** (bar penangkap bergerak), tingkatkan alat (`Dasar -> Tembaga -> Besi -> Emas -> Iridium`), pasang **Sprinkler otomatis**, selesaikan **18 Quest NPC**, dan lengkapi **40 Koleksi Museum Desa**.
- **Edge Cases & Save:** Tampilkan **Peringatan Hari ke-25** menjelang pergantian musim agar pemain tidak menanam benih terlambat; cegah energi di bawah 0 (otomatis tidur & bangun pagi hari dengan biaya istirahat ringan); auto-save otomatis tiap pagi hari baru.
- **Animasi & Audio:** Percikan air saat menyiram, tanaman bergoyang halus, efek hujan dan salju di `FarmCanvas`, bunyi panen ceria.
- **Banner SVG:** Ladang piksel subur berkotak rapi dengan kincir angin berputar dan 4 ikon musim di sudut atas.

---

## #68 `netrunner-cyber-campaign` — NetRunner 30-Mission Cyber Sim
- **Metadata:** `category: 'marathon'`, `duration: 'marathon'`, `immersive: false`, `supportsSaveExport: true`.
- **Keywords:** `['hacker', 'netrunner', 'cyber', 'terminal', 'jaringan', 'misi', 'puzzle', 'marathon']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `missions.ts[H]` (30 target jaringan eskalatif hingga Orbital Core), `commands.ts[H]` (parser perintah aman + tombol aksi cepat ramah HP), `hackingPuzzles.ts[XH]` (3 tipe mini-puzzle intrusi), `networkMap.tsx[H]` (graf node SVG/Canvas interaktif), `index.tsx[H]`.
- **Alur:** Antarmuka **3 Panel Responsif** (tab otomatis di Mobile): **Peta Node Jaringan**, **Terminal Perintah** (`scan`, `probe`, `crack`, `bypass`, `download`, `clear-logs`, `help`) lengkap dengan **tombol perintah cepat sekali tap** untuk HP, dan **Toko Hardware 6 Tier** (CPU, RAM, Proxy, Icebreaker). Selesaikan **30 Misi Kampanye** dan mini-puzzle intrusi (Hex Matrix, Signal Match, Port Sequence) sebelum **Trace Meter mencapai 100%** hingga menembus **Orbital Core**.
- **Keamanan, Edge Cases & Save:** Seluruh input terminal wajib melewati `sanitizeUserText(input, 96)` dan **dilarang mutlak** dieksekusi dengan `eval()` — gunakan parser token whitelisted di `commands.ts`. Jika Trace menyentuh `100%`, sesi misi hanya memutus koneksi + denda kredit kecil (save & hardware tetap aman 100%); auto-save setelah setiap misi atau upgrade hardware.
- **Animasi & Audio:** Paket cahaya kecil mengalir di sepanjang kabel graf node, efek ketik terminal cepat, bunyi detak peringatan saat Trace `> 75%`.
- **Banner SVG:** Layar terminal gelap menampilkan graf node bercahaya hijau-biru terhubung ke ikon gembok terbuka.

---

## #69 `synthmon-league` — SynthMon 48 Spesies & 8 Gym League
- **Metadata:** `category: 'marathon'`, `duration: 'marathon'`, `immersive: false`, `supportsSaveExport: true`.
- **Keywords:** `['monster', 'rpg', 'koleksi', 'gym', 'evolusi', 'league', 'turn-based', 'marathon']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `monsters.ts[H]` (48 spesies unik + 3 jalur evolusi + moveset), `worldData.ts[M]` (6 bioma, 8 Gym Leader, Turnamen Liga Juara), `MonsterSvg.tsx[XH]` (renderer vektor prosedural modular untuk 48 spesies, pecah sub-helper bila mendekati 300 baris), `battleEngine.ts[XH]` (matriks 6 elemen: Api, Air, Daun, Listrik, Bumi, Void), `index.tsx[H]`.
- **Alur:** Pilih **1 dari 3 Starter** -> jelajahi **6 Bioma** berbeda untuk bertarung dan menangkap monster liar menggunakan **Capture Core**, latih tim aktif **4 SynthMon** (plus **Kotak PC Cadangan** untuk menyimpan koleksi lainnya) agar naik level dan **berevolusi**, taklukkan **8 Gym Leader** untuk mengumpulkan lencana, menangkan **Turnamen Liga Juara**, dan lengkapi **SynthDex 48/48**.
- **Edge Cases & Save:** Jika seluruh tim pingsan, pemain otomatis dipulihkan penuh di **Pusat Medis** tanpa kehilangan monster atau item (zero softlock); rumus tangkap mempertimbangkan rasio HP + tier Capture Core secara transparan; auto-save setelah setiap pertarungan, penangkapan, dan perubahan tim.
- **Animasi & Audio:** Idle breathing halus pada SVG monster, animasi goyangan Capture Core 1..2..3 klik, kilau cahaya saat evolusi, efek elemen serangan.
- **Banner SVG:** 3 siluet monster geometris mengelilingi kapsul penangkap berkilau di tengah.

---

## #70 `kingdom-chronicles-rpg` — Kingdom Chronicles 100-Year Dynasty
- **Metadata:** `category: 'marathon'`, `duration: 'marathon'`, `immersive: false`, `supportsSaveExport: true`.
- **Keywords:** `['kerajaan', 'kingdom', 'dinasti', 'raja', 'strategi', 'event', 'ending', 'marathon']`.
- **Files & Effort:** `meta.ts[M]`, `banner.svg[M]`, `events.ts[XH]` (85+ event berantai dengan syarat state & konsekuensi jangka panjang), `mapProvinces.ts[H]` (12 provinsi peta SVG interaktif), `dynastyEngine.ts[XH]` (siklus 400 musim, suksesi pewaris tahta, 10 Ending Rahasia), `index.tsx[H]`.
- **Alur:** Pimpin sebuah kerajaan melintasi **400 Musim (100 Tahun)** dan beberapa generasi **Pewaris Tahta** (dengan trait unik). Jaga keseimbangan **5 Pilar Kerajaan**: `Kas`, `Pangan`, `Rakyat`, `Militer`, dan `Sains` (jika salah satu pilar jatuh ke `0`, kerajaan runtuh!). Kelola pembangunan & pajak pada **12 Provinsi di Peta SVG**, tanggapi **85+ Event Berantai** (wabah, diplomasi, pemberontakan, penemuan, perang, aliansi), catat seluruh sejarah di **Chronicle Log**, dan raih **1 dari 10 Ending Rahasia** yang terbuka permanen di **Galeri Ending**.
- **Keamanan, Edge Cases & Save:** `Chronicle Log` dapat di-export menjadi file teks/PNG aman (teks disanitasi, `URL.revokeObjectURL` bersih); auto-save otomatis setiap pergantian musim; Galeri Ending tersimpan terpisah di `pg70_endings_kingdom-chronicles-rpg` agar tetap bertahan saat memulai dinasti baru.
- **Animasi & Audio:** Transisi palet warna halus mengikuti 4 musim (`Semi`, `Panas`, `Gugur`, `Dingin`), bar 5 pilar bergerak spring dengan indikator kritis saat `<= 20%`, suara lonceng kerajaan saat ganti generasi.
- **Banner SVG:** Mahkota emas tegas di atas peta 12 provinsi berwarna editorial dengan panji bendera berkibar.
