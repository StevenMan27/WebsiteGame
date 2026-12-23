# Design System and UI Component Specification

## 1. Visual Identity: Console Shelf x Soft Modern

Bahasa visual resmi platform (menggantikan total warisan Neo-Brutalism):
- **Konsep:** rak konsol yang tenang. Permukaan bersih dengan `border 1px` rapi, radius bertingkat, dan elevasi soft shadow bertingkat. `banner.svg` tetap menjadi pusat perhatian; chrome UI tenang tanpa garis hitam tebal atau hard offset shadow.
- **Mode Eksplorasi / Museum (standar `#60 size-of-space`):** ruang kosong bernapas > 70% layar, header maksimal 3 baris tanpa pill soup, dock bawah 1 strip kompak.
- **Immersive Exception:** Game `immersive: true` mengambil palet tematik sendiri (hitam kosmik `#05070E`) di dalam `ImmersiveShell`, dengan kontrol utilitas tetap >= 44px.

## 2. Color Tokens (`src/index.css`)

Token didefinisikan di `:root` dan `[data-theme="dark"]` (BUKAN class `.dark`), menjamin WCAG AA+.

| Token | Light | Dark | Penggunaan |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#EFF3F8` | `#0B1120` | Latar Hub & Shell (immersive: `#05070E`) |
| `--bg-surface` | `#FFFFFF` | `#162033` | Kartu, modal, panel HUD |
| `--bg-subtle` | `#E6ECF4` | `#1E293B` | Chip netral, deck kontrol, area cekung |
| `--text-primary` | `#0F172A` | `#F8FAFC` | Judul & isi utama |
| `--text-secondary` | `#475569` | `#94A3B8` | Tagline, metadata |
| `--border-strong` | `#D6DFEC` | `#2C3A52` | Garis `1px` kartu/tombol/modal |
| `--accent` | `#2563EB` | `#3B82F6` | Aksi utama, focus ring, highlight |
| `--accent-hover` | `#1D4ED8` | `#60A5FA` | Hover aksen |
| `--accent-soft` | `#DBEAFE` | `#1E3A5F` | Chip aktif & sorotan pencarian |
| `--status-success` | `#15803D` | `#4ADE80` | Menang / valid |
| `--status-warning` | `#B45309` | `#FBBF24` | Peringatan / favorit |
| `--status-danger` | `#DC2626` | `#F87171` | Salah / reset |
| `--status-*-solid` + `--status-solid-ink` | `#047857`/`#B45309`/`#B91C1C` + putih | `#4ADE80`/`#FBBF24`/`#F87171` + `#0F172A` | Badge & tombol status solid (kontras AA+) |

### Elevation Scale (Soft Modern)
- `--shadow-sm`: `0 2px 6px rgba(15, 23, 42, 0.05)`
- `--shadow-md`: `0 6px 18px rgba(15, 23, 42, 0.06)`
- `--shadow-lg`: `0 14px 30px rgba(37, 99, 235, 0.14)`

### Aturan Kontras
- Teks normal `>= 4.5:1`; teks besar (`>= 18px bold` / `>= 24px`) & ikon UI `>= 3:1`.
- DILARANG `#10B981` di atas `#E6ECF4`; gunakan `#047857` + putih.
- Teks di atas foto/pad terang memakai scrim `bg-slate-950/72` (`>= 8.54:1`).
- Sinkronkan `<meta name="theme-color">`: Light `#F8FAFC`, Dark `#0B1120`.

## 3. Typography, Radii, and Layout Grid

### 3.1 Font Families (Google Fonts di `index.html`)
- **Display (`--font-display`):** `'Space Grotesk'` `600/700`, tracking `-0.02em`, `text-wrap: balance`.
- **Body (`--font-sans`):** `'Plus Jakarta Sans'` `400/500/600`, body `16px`, panjang baris `65-75ch`.
- **Angka (`--font-mono`):** `'JetBrains Mono'` `500/700`, selalu `font-variant-numeric: tabular-nums`.
- Format angka Indonesia konsisten (`13,2 m`, `3,57x`, `1 : 965.303 Bumi`); DILARANG menulis `0% Bumi`.

### 3.2 Radius Scale (Terkunci)
- Container/deck besar: `16px` (`rounded-2xl`), hero `24px`.
- Kartu & tombol: `12px` (`rounded-xl`).
- Chip/tag/badge: `8px` (`rounded-lg`); pill `rounded-full` hanya untuk elemen ringkas.

### 3.3 Responsive Layout Rules
- `html, body { overflow-x: clip; }` (bukan `overflow-x: hidden` / `100vw`).
- `min-h-[100dvh]`, `env(safe-area-inset-bottom)` di dock bawah.
- Kontainer Hub `max-width: 1320-1360px`, padding `16px` (mobile) s.d. `32px`.
- Target sentuh minimal `44x44px` + `touch-manipulation`; hover hanya di `@media (hover: hover) and (pointer: fine)`.
- Glassmorphism maks 1-2 permukaan utama (header sticky, 1 dock), DILARANG menumpuk blur di setiap kartu/chip.
- Hierarki heading: tepat 1 `<h1>` terlihat per view (Hub memakai `<h1 class="sr-only">`).

## 4. Core Component Specifications (`src/app/components/`)

### 4.1 `GameCard.tsx`
1. **Banner Frame (16:9):** `aspect-video`, `overflow-hidden`, border `1px`; `<img>` `width/height` eksplisit, `loading="lazy"` (kecuali featured `eager` + `fetchPriority="high"`), `decoding="async"`.
2. **Judul & Favorit:** judul `Space Grotesk` + tombol bintang `44x44px` (`aria-label`, `aria-pressed`), aktif memakai `--status-warning` + `--status-solid-ink`.
3. **Metadata:** kategori, durasi, dan best score lokal (`JetBrains Mono`, hanya jika ada rekor).
4. **Interaksi:** hover `translateY(-3px)` + `--shadow-lg` hanya di pointer fine; press `scale(0.97)`.

### 4.2 `FuzzySearchBar.tsx` (+ `fuzzySearchParts.tsx`)
- `role="combobox"`, `aria-expanded`, `aria-autocomplete="list"`, `aria-controls`, `aria-activedescendant` menunjuk `role="option"` aktif.
- `maxLength={80}` + `sanitizeUserText`; shortcut `/` & `Ctrl+K`; `ArrowUp/Down/Home/End`, `Enter`, `Escape`.
- Panel saran: 3 riwayat (`pg70_search_history`) + chip populer; fallback 4 game terdekat; highlight segmen cocok; semua target `44px`, `border 1px`.

### 4.3 `CategoryFilterBar.tsx`
- Grup toggle (`role="group"` + `aria-pressed`, BUKAN `tablist` karena memfilter konten), roving `ArrowLeft/Right/Home/End`.
- Toggle Favorit, dropdown urutan dengan type guard (`isSortValue`), counter `tabular-nums`, indikator `layoutId` saat motion aktif.

### 4.4 `GameShell.tsx`
- Header sticky `border-b 1px`, `backdrop-blur` tunggal.
- Kiri: `<- Hub` (`44px`), judul `<h1>`, badge kategori.
- Kanan: HUD opsional + grup utilitas `44x44px` (Panduan, Audio, Motion, Tema, Save Slot, Reset).
- **Reset 2 langkah:** klik pertama mengubah tombol menjadi konfirmasi `Yakin?` (`--status-danger-solid`) dengan timeout 3,5 detik; klik kedua mengeksekusi `onReset`.
- `InstructionModal` & `SaveSlotModal` di-mount di sini (hanya untuk game yang tidak merender shell sendiri).

### 4.5 `ImmersiveShell.tsx`
- Stage penuh `min-h-[100dvh]` milik game.
- Kiri atas: tombol `Hub` `44px`, latar `#0B1120/70` + `border-white/15` + `backdrop-blur-md`.
- Kanan atas: pill utilitas `44x44px` (Info, Audio, Motion `--accent` `#3B82F6` saat aktif, Tema, Save Slot bila `supportsSaveExport`).
- Mendukung `saveBridge` sehingga game immersive marathon dapat memakai `SaveSlotModal`.

### 4.6 `SaveSlotModal.tsx` (+ `SaveSlotPanels.tsx`, `useFocusTrap.ts`)
- Status save: waktu auto-save terakhir, versi skema, ukuran payload.
- Tab `export`/`import` (`role="tablist"`, roving `ArrowLeft/Right`, target `44px`).
- Export: kode Base64 ber-checksum, tombol Salin (timer feedback dibersihkan saat unmount) + Unduh `.txt` (object URL di-revoke segera setelah klik).
- Import: textarea `maxLength={MAX_SAVE_BYTES}`, pesan error spesifik tanpa mengubah progres aktif.
- Reset: konfirmasi 2 langkah, token `--status-danger-solid`.
- Focus trap + restore focus + `Escape` via `useFocusTrap`.

### 4.7 `InstructionModal.tsx`
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trap, `Escape`, restore focus.
- Tabel 2 kolom Kontrol Desktop / Mobile + statistik lokal.

### 4.8 `HeroCarousel.tsx`
- `aria-roledescription="carousel"`, heading stabil `h2` (tidak berganti tag saat slide berubah).
- Auto-advance `5000ms` pause saat hover, fokus, tab hidden, dan tombol Jeda/Putar `aria-pressed` (WCAG 2.2.2).
- Swipe hanya bila `|dx| > |dy|`; wheel horizontal berhenti di ujung scroll.

## 5. Hub Ordering

- Urutan default `featured` mengikuti `sortGames` di `gamesRegistry.ts`; hanya game terdaftar penuh yang tampil, tanpa tombol mati.
- Tidak ada badge promosi klise (`Flagship #01`, `Revolutionary`).

## 6. Anti-AI-Slop Visual Guardrails

1. Tidak ada gradien ungu-pink/cyan neon sebagai latar utama.
2. Tidak ada emoji mentah sebagai ikon UI; gunakan `Icons.tsx` (stroke `2px`, `stroke-linecap="round"`).
3. Tidak ada kartu bersarang atau garis dekoratif samping tanpa fungsi semantik.
4. Tidak ada teks marketing kosong atau label tombol generik; gunakan label aksi spesifik.
5. Tidak ada karakter em dash (`U+2014`) di UI copy; gunakan `:`, `.`, atau koma.
6. Tidak ada `border-2` hitam tebal, `shadow-[Npx_Npx_0...]`, `transition-all`, atau `ease-in`.
