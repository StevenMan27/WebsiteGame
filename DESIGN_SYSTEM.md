# Design System and UI Component Specification

## 1. Visual Identity: Clean Tactile Editorial / Modern Neo-Brutalism

Platform Hub dan Game Shell memakai bahasa visual **Clean Tactile Editorial / Modern Neo-Brutalism**:
- Permukaan bersih berstruktur tegas, garis batas tajam `2px`, bayangan solid bergaya cetak (hard offset shadow), dan satu warna aksen utama **Biru Kobalt** sehingga 70 ilustrasi `banner.svg` menjadi pusat perhatian visual tanpa bertabrakan dengan warna chrome UI.
- **Immersive Exception:** Game bertanda `immersive: true` (`#32 draw-a-perfect-circle`, `#48 the-deep-sea`, `#49 space-elevator`, `#50 universe-forecast`, `#60 size-of-space`) mengambil palet tematik penuhnya sendiri (hitam kosmik `#05070E`, gradasi laut dalam, atmosfer bumi) di dalam `ImmersiveShell`.

## 2. Color Tokens (CSS Custom Properties)

Seluruh warna didefinisikan di `:root` dan `[data-theme="dark"]` di `src/index.css` untuk menjamin kontras WCAG `>= 4.5:1` (teks normal) dan `>= 3:1` (teks besar, border, fokus).

| Token | Light Mode (Default) | Dark Mode (Controlled) | Penggunaan |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F8FAFC` | `#0B1120` | Latar halaman Hub & Shell |
| `--bg-surface` | `#FFFFFF` | `#1E293B` | Permukaan kartu, modal, panel HUD |
| `--bg-subtle` | `#F1F5F9` | `#0F172A` | Chip filter, input area, slot sekunder |
| `--text-primary` | `#0F172A` | `#F8FAFC` | Judul, label utama, isi penting |
| `--text-secondary` | `#475569` | `#94A3B8` | Tagline, keterangan kontrol, metadata |
| `--border-strong` | `#0F172A` | `#475569` | Border kartu, tombol, modal (`2px solid`) |
| `--shadow-ink` | `#0F172A` | `#020617` | Warna bayangan offset solid |
| `--accent` | `#2563EB` | `#3B82F6` | Aksi utama, tombol aktif, focus ring, highlight |
| `--accent-hover` | `#1D4ED8` | `#60A5FA` | Status hover tombol aksen |
| `--accent-soft` | `#DBEAFE` | `#1E3A5F` | Latar chip aktif & sorotan kata pencarian |
| `--status-success` | `#15803D` | `#22C55E` | Menang, valid, target tercapai |
| `--status-warning` | `#B45309` | `#F59E0B` | Peringatan, combo aktif, favorit |
| `--status-danger` | `#DC2626` | `#EF4444` | Salah, nyawa kritis, tombol reset/bahaya |

### Tactile Shadow & Elevation Scale
- `--shadow-sm`: `2px 2px 0px var(--shadow-ink)` (status ditekan / badge)
- `--shadow-md`: `4px 4px 0px var(--shadow-ink)` (default kartu & tombol)
- `--shadow-lg`: `6px 6px 0px var(--shadow-ink)` (hover kartu & modal fokus)

## 3. Typography, Radii, and Layout Grid

### 3.1 Font Families (Dimuat dari Google Fonts di `index.html`)
- **Display & Headings (`--font-display`):** `'Space Grotesk', sans-serif` — bobot `600`, `700`, `text-wrap: balance`, tracking `-0.02em`.
- **Body & Interface (`--font-sans`):** `'Plus Jakarta Sans', sans-serif` — bobot `400`, `500`, `600`, ukuran body utama `16px`, panjang baris baca `65-75ch`.
- **Numbers, Timers, Scores & Terminal (`--font-mono`):** `'JetBrains Mono', monospace` — bobot `500`, `700`, selalu aktifkan `font-variant-numeric: tabular-nums`.

### 3.2 Corner Radius Scale (Terkunci & Konsisten)
- Kartu & Modal: `12px` (`rounded-xl`)
- Tombol, Input, Panel HUD: `8px` (`rounded-lg`)
- Badge & Chip: `6px` (`rounded-md`)
- Tidak menggunakan gaya all-pill berlebihan untuk elemen struktural.

### 3.3 Responsive Layout Rules
- `html, body { overflow-x: clip; }` (dilarang `overflow-x: hidden` pada root atau lebar `100vw` yang memicu scrollbar horizontal).
- Tinggi layar penuh memakai `100dvh` / `min-h-[100dvh]`, bukan `100vh` mentah.
- Kontainer Hub berpusat dengan `max-width: 1360px`, padding horizontal `16px` (mobile) s.d. `32px` (desktop).
- Grid kartu Hub: `grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr))` dengan `gap: 24px`.
- Target sentuh seluruh tombol, tab, chip, dan kontrol game di layar sentuh minimal `44x44px`.
- Browser surface details: `::selection` memakai `--accent` & putih, `caret-color: var(--accent)`, `:focus-visible` menampilkan `outline: 2px solid var(--accent); outline-offset: 2px;`.

## 4. Core Component Specifications (`src/app/components/`)

### 4.1 `GameCard.tsx`
Setiap kartu di Hub menampilkan struktur konsisten berikut (tanpa nested card di dalam kartu):
1. **Animated Banner Frame (16:9):** Container `aspect-video` di puncak kartu (`overflow-hidden`, border bawah `2px solid var(--border-strong)`), memuat `banner.svg`. Pojok kiri atas menampilkan badge nomor `#01`..`#70` (khusus flagship `#60 size-of-space` menampilkan badge tegas `FEATURED #1`).
2. **Header Baris Judul:** Judul game (`Space Grotesk` 18px bold) di kiri dan tombol Favorit ikon bintang SVG (`aria-label`, `aria-pressed`, target `44x44px`) di kanan.
3. **Tagline:** Maksimal 2 baris singkat (`Plus Jakarta Sans` 14px, `--text-secondary`) menjelaskan premis inti secara lugas.
4. **Footer Metadata:**
   - Badge Kategori (`Eksplorasi`, `Eksperimen`, `Refleks`, `Puzzle`, `Fisika`, `Sandbox`, `Marathon`)
   - Badge Durasi (`Quick`, `Medium`, `Endless`, `Marathon`)
   - Indikator Best Score lokal dalam `JetBrains Mono` (hanya muncul jika pemain sudah memiliki rekor tersimpan di `pg70_best_<slug>`).
5. **Interaksi:** Hover mengangkat kartu `(-2px, -2px)` dengan `--shadow-lg`; klik/tekan memipihkan `(+2px, +2px)` dengan `--shadow-sm`.

### 4.2 `FuzzySearchBar.tsx`
- **Input & Shortcut:** Input teks dengan ikon kaca pembesar SVG, placeholder konkret (`Cari 70 game, kategori, atau kata kunci...`), lencana shortcut `/` atau `Ctrl+K` (tersembunyi di mobile sempit), tombol Clear saat terisi, `maxLength={80}`.
- **Reaktivitas 0ms Lag:** Memanfaatkan `useDeferredValue` dari React 19 untuk memisahkan input ketikan dari kalkulasi hasil pencarian.
- **Navigasi Keyboard Penuh:** `/` atau `Ctrl+K` / `Cmd+K` memfokuskan bar; `ArrowUp` / `ArrowDown` memindahkan sorotan hasil; `Enter` langsung membuka game tersorot; `Escape` menutup dropdown atau membersihkan fokus.
- **State Kosong (Saat Fokus):** Menampilkan 3 riwayat pencarian terakhir (`pg70_search_history`) + 5 chip populer (`Space`, `Marathon`, `Puzzle`, `Password`, `Alchemy`).
- **Indikator Koreksi Typo & Highlight:** Jika hasil terbaik berasal dari Damerau-Levenshtein typo tolerance (misal `"spcae"` -> `"Size of Space"`), tampilkan chip koreksi halus dan sorot segmen huruf cocok.
- **Smart Fallback:** Ketika 0 hasil melewati ambang skor cocok, tampilkan panel rapi berisi **4 game terdekat** beserta tombol reset filter agar pengguna tidak pernah menemui layar kosong buntu.

### 4.3 `CategoryFilterBar.tsx`
- Baris filter horizontal (scroll menyamping mulus di mobile tanpa memicu overflow halaman) berisi:
  - Tab Kategori (`Semua`, `Eksplorasi`, `Eksperimen`, `Refleks`, `Puzzle`, `Fisika`, `Sandbox`, `Marathon`) dengan indikator aktif Framer Motion `layoutId="active-category-tab"`.
  - Filter Durasi (`Semua Durasi`, `Quick`, `Medium`, `Endless`, `Marathon`) dengan `layoutId="active-duration-tab"`.
  - Toggle `Favorit` dan dropdown urutan (`Featured Default`, `Ringan -> Berat (#01-#70)`, `Berat -> Ringan (#70-#01)`, `Judul A-Z`).
- Menampilkan counter hasil real-time (`Menampilkan X dari 70 game` dalam `tabular-nums`).

### 4.4 `GameShell.tsx`
Bingkai standar untuk seluruh game dengan `immersive: false`:
- **Top Bar (`border-b-2`, sticky opsional di desktop):**
  - Kiri: Tombol kembali `<- Hub` (`<Link to="/">`), nomor & judul game, badge kategori.
  - Tengah/Kanan: Slot HUD opsional yang dikirim game (skor, timer, level, nyawa) + grup tombol utilitas (`Panduan`, `Audio On/Off`, `Motion Normal/Reduced`, `Tema Light/Dark`, `Save Slot` khusus `supportsSaveExport: true`, `Reset`).
- **Stage Area:** Kontainer terpusat responsif tempat game dirender dengan ruang napas konsisten dan dukungan tinggi layar dinamis (`dvh`).
- **Mobile Adaptation:** Tombol utilitas yang kurang sering dipakai diringkas rapi agar stage game tetap memaksimalkan ruang layar ponsel `390px`.

### 4.5 `ImmersiveShell.tsx`
Bingkai layar penuh untuk game dengan `immersive: true` (`#32`, `#48`, `#49`, `#50`, `#60`):
- Stage game menguasai `100%` lebar dan `min-h-[100dvh]` dengan latar penuh milik game.
- **Floating Top-Left Back Button:** Tombol melayang minimalis `"<- Hub"` di pojok kiri atas (`fixed top-4 left-4 z-50`), memakai kontras tinggi (latar `#0F172A/85`, border `1.5px solid #CBD5E1/40`, teks `#F8FAFC`) agar tetap terbaca di atas latar terang maupun gelap.
- **Floating Top-Right Utility Pill:** Tombol ringkas `Info`, `Audio`, dan `Reduced Motion` yang tidak menghalangi interaksi kanvas.

### 4.6 `SaveSlotModal.tsx`
Modal manajemen progres untuk 10 game Marathon (`#61`-`#70`):
- **Status Save Lokal:** Menampilkan waktu auto-save terakhir, versi skema, dan ukuran payload.
- **Tab Export:** Menghasilkan kode Base64 ber-checksum dari `saveManager.ts`, tombol `Salin Kode` dengan feedback status tersalin + tombol `Unduh .txt`.
- **Tab Import:** Textarea terkontrol (`maxLength={65536}`), tombol `Validasi & Muat`, menampilkan pesan error spesifik (ukuran berlebih, format rusak, checksum tidak cocok, game berbeda) tanpa mengubah progres aktif jika gagal.
- **Reset Progres:** Memerlukan konfirmasi eksplisit 2 klik (`Hapus Save` -> `Konfirmasi Hapus Permanen`) agar tidak tertekan tidak sengaja.

### 4.7 `InstructionModal.tsx`
Modal ringkas saat tombol `Panduan` dibuka:
- Ringkasan tujuan game (2-3 poin konkret).
- Tabel 2 kolom: **Kontrol Desktop** (Mouse + Keyboard) dan **Kontrol Mobile** (Touch / Swipe / Tombol Virtual).
- Statistik tersimpan lokal (skor terbaik / pencapaian tertinggi).

## 5. Hub Default Ordering & Featured Flagship

- Di halaman beranda `HubPage.tsx`, urutan default (`Featured Default`) mem-pin flagship **`#60 size-of-space` (The Size of Space)** di posisi pertama (`featuredOrder: 1`) lengkap dengan kartu tampilan menonjol atau badge `FEATURED #1`, diikuti daftar game yang sudah dirilis sesuai urutan katalog `#01` s.d. `#70`.
- Kartu tidak pernah menampilkan game yang belum diimplementasikan sebagai tombol mati: hanya game yang sudah terdaftar penuh di `src/registry/gamesRegistry.ts` yang tampil dan dapat langsung dimainkan 100%.

## 6. Anti-AI-Slop Visual Guardrails

1. Tidak ada gradien ungu-pink/cyan neon sebagai latar halaman atau kartu Hub.
2. Tidak ada emoji mentah (`🚀`, `🔥`, `🎮`) sebagai pengganti ikon tombol UI atau ilustrasi kartu; gunakan ikon SVG stroke konsisten (`2px` stroke, `stroke-linecap="round"`).
3. Tidak ada kartu bersarang (card di dalam card) atau garis dekoratif samping tanpa fungsi semantik.
4. Tidak ada teks marketing kosong, angka pengunjung palsu, atau label tombol generik (`Learn More`, `Try Now`). Gunakan label aksi spesifik (`Mainkan`, `Mulai Eksplorasi`, `Salin Kode Save`, `Ulangi Ronde`).
