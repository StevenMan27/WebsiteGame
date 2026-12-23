# Anti-AI-Slop, Image Craft, Motion & Design Engineering Standards

Dokumen ini menjadi filter wajib untuk seluruh pekerjaan UI, aset gambar (foto asli & Nano Banana), SVG, copywriting, animasi, aksesibilitas, dan komentar kode di repositori `WebsiteGame`.
**Arah visual aktif proyek (menggantikan catatan lama Neo-Brutalism di `DESIGN_SYSTEM.md` dan `MOTION_SYSTEM.md`):** **Console Shelf × Soft Modern** (`#EFF3F8` light / `#0B1120` dark, aksen tunggal `#2563EB` / `#3B82F6`, border tipis `1px`, sudut membulat bertingkat, bayangan ambient lembut, nol `shadow-[4px_4px_0px_...]`).
**Dial aktif (`ENERGY / RHYTHM / MOTION`):**
- Hub & Game Shell: `ENERGY 2 / RHYTHM 2 / MOTION 2` (bersih, taktil, responsif tanpa kebisingan visual).
- Immersive Showcases (`#32`, `#48`, `#49`, `#50`, `#60`): `ENERGY 3 / RHYTHM 3 / MOTION 3` (sinematik, fotografi nyata, paralaks halus & fisika kontinu).

## 1. Anti-AI-Slop untuk Gambar, Foto Asli & Nano Banana

### Prioritas Lapis 1: Foto Dunia Nyata (Self-Hosted)
- Selalu prioritaskan foto asli domain publik (`NASA`, `ESA`, `JWST`, `EHT`, `NOAA Ocean Exploration`, `Wikimedia Commons Public Domain / CC0`).
- Simpan seluruh aset secara lokal di `public/images/<folder>/` (struktur aktif: `space/` 36 foto, `ocean/` 17 foto, `banners/` 14 painted cover; untuk game baru gunakan subfolder `public/images/<slug>/` atau format `.webp` terkompresi <= 65 KB/file, dimensi maks 640px atau 800px lebar).
- Patuhi CSP `img-src 'self' data: blob:` (nol hotlink eksternal).
- **Wajib audit visual sebelum commit (contact sheet):** cek setiap gambar satu per satu; hapus dan ganti jika berupa gambar kartun, foto salah subjek, duplikat buram, teks rusak, atau ber-watermark.
- Catat sumber foto di `ASSET_CREDITS.md` (nama file, sumber resmi/kredit).

### Lapis 2: Fallback Mandiri ke Nano Banana (Anti-Slop Prompting)
Gunakan Nano Banana hanya untuk objek konseptual/teoretis/fantasi atau ketika foto asli tidak tersedia/rusak.
- **Tanda gambar AI slop (DILARANG KERAS):** kilau plastik CGI berlebihan, gradien ungu-pink/teal-oranye klise, lens flare palsu, bola bercahaya generik, karakter 3D blob tanpa koneksi produk, teks/huruf rusak atau terpotong, watermark, garis tepi kartun hitam kaku, objek melayang tanpa bayangan kontak, UI/HUD palsu yang terbakar ke dalam gambar.
- **Struktur prompt wajib (ilmiah / studio nyata):**
  1. Subjek spesifik dan akurat secara fisik/anatomi/arsitektur.
  2. Sudut kamera, framing terpusat, dan panjang fokus nyata.
  3. Pencahayaan fisik realistis (mis. cahaya matahari ruang hampa yang tegas di tepi planet, bioluminesensi laut dalam lembut, studio softbox netral untuk katalog produk, cahaya siang mendung alami untuk lanskap).
  4. Imperfeksi & tekstur permukaan nyata (kawah, debu regolit, logam brushed tergores halus, kaca reflektif, sisik organik, caustics air).
  5. Integrasi latar mulus: untuk objek luar angkasa gunakan `"isolated centered subject on pure pitch-black #05070E void background, NASA Hubble/JWST scientific photography style"`; untuk cutout/katalog gunakan `"clean studio natural-history/product photography, crisp edges on uniform solid background"`.
  6. Akhiran wajib: `"no text, no typography, no watermark, no UI overlay, no purple-pink neon gradient, no fake lens flare, no plastic CGI sheen, no cartoon outline"`.
- **Verifikasi:** periksa hasil gambar; ulangi maksimal 1 kali jika ada artefak atau teks rusak.

### Standar SVG In-Game
- Hindari stroke hitam tebal seragam (`#0F172A` 2-4px) pada semua bentuk datar.
- Gunakan kurva Bézier organik, gradien berlapis (`linearGradient`/`radialGradient`), bayangan kontak lembut, dan `feGaussianBlur` terbatas hanya pada aksen cahaya (glow fokus, laser, nebula, atmosfer planet).
- Hormati `@media (prefers-reduced-motion: reduce)` di dalam animasi SVG.

## 2. Hard Gate UI, Visual & Kebersihan Kode

Pelanggaran poin ini berarti GAGAL dan wajib diperbaiki sebelum commit:
- **R-02 Copywriting:** dilarang memakai em dash (`—`) di teks antarmuka. Gunakan koma, titik, titik dua, atau tanda kurung.
- **R-03 Mobile & Touch:** layout wajib reflow di phone (`390px`), tablet (`768px`), dan desktop (`1280px+`). Nol horizontal overflow (`overflow-x: clip`), gunakan `dvh` bukan `100vh`, fluid type `clamp()`, grid `minmax()`, target sentuh minimal `44x44px` dengan jarak antar tombol.
- **R-17 / R-18 / R-36 / R-38 Kejujuran Konten:** nol statistik palsu, testimoni fiktif, klaim keamanan tanpa bukti, atau nama filler (`John Doe`). Gunakan fakta nyata atau label eksplisit `[DATA ASLI]` / `"Segera hadir"`.
- **R-25 Kontras WCAG AA:** teks normal wajib >= `4.5:1`, teks besar (>= 18px) dan batas komponen/ikon interaktif wajib >= `3:1` di Light & Dark Mode. Teks di atas foto wajib memakai scrim/overlay gelap yang diuji di titik paling terang. Jangan menebak kontras abu-abu dengan mata.
- **R-24 / R-26 / R-27 Kontrol & State Nyata:** setiap tombol, link, filter, dan modal wajib berfungsi nyata (nol tombol mati atau placebo yang hanya memunculkan toast palsu). Sediakan state empty, loading, dan error yang menyebut penyebab serta aksi berikutnya.
- **R-32 / R-39 Aksesibilitas & Semantik:** seluruh kontrol bisa dioperasikan keyboard (`Tab`, `Enter`, `Space`, `Escape` untuk modal), memiliki `:focus-visible` kontras tinggi (nol bare `outline: none`), `cursor: pointer` pada kontrol aktif dan `cursor: not-allowed` saat nonaktif, elemen semantik `<button>`/`<a href>` (nol `<div onClick>`), `aria-label` untuk tombol ikon, `alt` untuk setiap `<img>`, `<label>` terlihat untuk input, umpan balik tidak hanya mengandalkan warna, dan motion non-esensial berhenti pada `prefers-reduced-motion: reduce`.
- **R-33 Sumber Asli:** dilarang menulis script eksternal (`.py`/`.js`/regex) untuk mem-patch file sumber/CSS secara massal. Edit langsung file sumber.
- **R-34 / R-35 Dual Theme & Verifikasi:** Light Mode dan Dark Mode wajib sama-sama bekerja penuh. Jalankan `npm run typecheck && npm run build` sebelum commit final; jangan melaporkan skor Lighthouse/Vitals yang tidak diukur.
- **R-40 Performa Media:** setiap `<img>`/`<video>` wajib memiliki `width` dan `height` atau `aspect-ratio`. Gambar hero utama jangan `loading="lazy"` dan pasang `fetchpriority="high"`; gambar di luar viewport pakai `loading="lazy" decoding="async"`.

## 3. Purpose-Gate & Anti-Slop Visual (Dose Caps)

Teknik dekoratif hanya boleh dipakai jika ada alasan hierarki/identitas yang jelas:
- **R-01 / R-29 Palet:** batasi 2-3 warna inti + 1 aksen utama. Dilarang gradien biru-ungu/ungu-pink/neon pelangi sebagai latar halaman default.
- **R-04 Ikon:** dilarang emoji mentah sebagai pengganti ikon UI, tombol, atau ilustrasi. Hindari ikon generik tanpa kaitan (sparkle, magic, diamond, orb, robot).
- **R-06 Tipografi:** tracking spesifik ukuran (`-0.02em` di heading besar, normal di body, sedikit longgar di teks kecil). Monospace (`JetBrains Mono` + `tabular-nums`) hanya untuk angka, timer, skor, harga, dan terminal, bukan judul pemasaran raksasa.
- **R-07 Latar:** hindari grid kotak, kertas milimeter, atau dot grid dekoratif tanpa identitas produk.
- **R-09 / R-10 / R-12 / R-13 Dose Caps:**
  - Badge kapsul hanya untuk status nyata (bukan "AI Powered", "Beta", "New" dekoratif, dan bukan pill eyebrow di atas H1 yang mengulang judul).
  - Glassmorphism (`backdrop-filter: blur`) maksimal 1-2 permukaan utama (header/modal), bukan semua kartu sekaligus.
  - Bayangan dipakai untuk menandai elevasi nyata, bukan membuat setiap elemen mengambang.
  - Glow hanya untuk 1-2 aksen fokus utama (mis. objek aktif, sinar laser, atau node aktif).
- **R-11 Radius:** gunakan skala radius bertingkat sesuai fungsi (kartu besar, kontrol sedang, chip kecil), jangan semua elemen dipaksa pill-shape.
- **R-14 / R-05 Komposisi:** hindari nested boxes berlapis (border di dalam border di dalam border) dan template kaku (bento mosaic paksa, terminal palsu, 3 langkah seragam). Utamakan whitespace sebagai struktur.
- **R-08 Panah tombol:** jangan menempelkan `->` di setiap tombol sebagai dekorasi.

## 4. Anti-AI-Slop Copywriting

- Dilarang kata kosong & buzzword: `unlock`, `elevate`, `empower`, `delve`, `showcase`, `seamless`, `revolutionary`, `cutting-edge`, `next-level`, `robust`, `game-changer`, `ultimate`, `effortless`, `AI Powered`, `Intelligent`.
- Dilarang CTA generik (`Get Started`, `Learn More`, `Try Now`, `Explore`, `Discover`); pakai label aksi spesifik (`Mainkan`, `Mulai Tes`, `Salin Kode Save`, `Ulangi Ronde`).
- Hindari pola AI klasik: pembuka/penutup ala chatbot, *negative parallelism* ("bukan sekadar X, tapi Y"), *rule of three* dipaksakan, kalimat penutup sok dramatis ("Read that again."), tumpukan tanda seru, dan emoji pada heading/bullet.
- Gunakan kalimat lugas, spesifik, dan manusiawi.

## 5. Motion, Fluid Physics & Design Engineering (Emil Kowalski + Apple)

### Animasi UI (Framer Motion & CSS)
- **Tentukan perlu animasi atau tidak:** jangan animasikan aksi keyboard yang diulang ratusan kali sehari.
- **Durasi & easing:** transisi UI `< 300ms` (modal/drawer/toast boleh 200-450ms). Gunakan `ease-out` kustom `[0.22, 1, 0.36, 1]` atau spring (`SPRING_SNAPPY` / `bounce: 0` default); dilarang `ease-in` untuk UI dan dilarang `transition: all` (sebut properti spesifik).
- **Transisi alami:** jangan mulai dari `scale(0)` (mulai dari `scale(0.95)` + `opacity: 0`). Popover skalanya berasal dari pemicu (`transform-origin`), modal tetap di tengah.
- **Feedback instan:** respons saat `pointerdown` / `:active` (`scale(0.97)` 100-160ms). Gate animasi hover di `@media (hover: hover) and (pointer: fine)`.
- **Compositor only:** hanya animasikan `transform`, `opacity`, `clip-path`, atau `filter` ringan (blur < 20px). Hindari animasi `width`/`height`/`top`/`left` dan hindari memperbarui CSS variable di parent setiap frame drag.
- **Interruptible & gesture-driven:** gunakan CSS transition/spring (bukan `@keyframes`) untuk UI dinamis yang bisa diinterupsi. Drag memakai `setPointerCapture`, menghormati grab offset, mengabaikan sentuhan ganda liar, rubber-band di batas tepi, dan velocity handoff saat dilepas.
- **Multimodal:** audio Web Audio dan feedback visual dipicu pada frame kejadian yang sama.
- **Aksesibilitas:** tangani `prefers-reduced-motion: reduce` (ganti slide/parallax/shake dengan cross-fade lembut atau nol gerak), `prefers-reduced-transparency: reduce`, dan `prefers-contrast: more`. Sesuatu yang bergerak > 5 detik wajib bisa dijeda atau merespons interaksi pengguna.

### Animasi Canvas & Foto Hidup (60-144 FPS)
- Wajib exponential damping independen frame rate: `damp(curr, target, lambda, dt) = curr + (target - curr) * (1 - Math.exp(-lambda * dt))` dengan `dt` di-clamp <= `0.05`.
- Pause loop saat `document.hidden === true`.
- Untuk foto realistis (seperti `#60 size-of-space` & `#48 the-deep-sea`): micro-parallax halus (+/- 6px), rotasi/drift zero-gravity sangat pelan, atmosfer tipis terkontrol, dan preload cerdas (`i-2..i+2`) agar nol kedip saat berpindah.

## 6. Higienitas Komentar Kode

- Dilarang separator dekoratif (`// ====`, `/* ---- */`), komentar yang mengulang baris kode, narasi langkah (`// Step 1`), label kosong (`// Main logic`), TODO samar, komentar riwayat edit (`// Added...`, `// Fixed...`), alasan jalan pintas (`// Simplified for brevity`), dan emoji di komentar.
- Tulis 1-2 baris pendek hanya untuk menjelaskan alasan, invarian, batasan platform, atau isu keamanan yang tidak terlihat langsung dari kode.

## 7. Delivery Gate Sebelum Commit Final

1. Nol `em dash`, nol buzzword AI, nol emoji ikon, nol statistik/testimoni rekaan.
2. Seluruh gambar sudah diaudit secara visual, tersimpan lokal (`public/images/`), memiliki `width`/`height` atau `aspect-ratio`, dan bebas kotak background kasar.
3. Kontras >= `4.5:1` / `3:1`, focus ring terlihat, keyboard & 44px mobile touch target aman di Light & Dark Mode.
4. `npm run typecheck && npm run build` lulus 0 error, `npm audit --omit=dev` 0 vulnerability.
5. `git status` bersih, pesan commit 1 baris tanpa `Co-authored-by` / atribusi AI, author `StevenMan27`, ter-push ke `origin/phase-0-foundation`.
