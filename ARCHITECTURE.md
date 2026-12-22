# Architecture Blueprint

## 1. Product Vision and System Boundaries

Platform ini adalah web playground interaktif berisi **70 game dan eksperimen web** yang berjalan **100% di sisi klien (client-side)**.

Batasan arsitektur mutlak:
- **Zero Backend:** Tidak ada REST API, GraphQL, WebSocket, server database, atau serverless function.
- **Zero External Runtime API:** Seluruh logika game, fisika, generator puzzle, AI lawan, kamus kata, graf alkimia, synthesizer suara (Web Audio API), ilustrasi vektor (SVG), pencarian fuzzy, dan manajemen save berjalan lokal di browser.
- **Dual-Hosting Ready:** Artefak build statis (`dist/`) dapat langsung dideploy ke **Microsoft Azure Static Web Apps (Free Tier: 100 GB bandwidth/bulan, 250 MB storage)** sekaligus kompatibel penuh dengan **GitHub Pages** tanpa perubahan kode.
- **Strict Modularity:** Pola **1 Game = 1 Folder Terisolasi** (`src/games/<slug>/`), dimuat dinamis menggunakan `React.lazy()` sehingga halaman Hub tetap cepat dan ringan.

## 2. Technology Stack

| Layer | Teknologi | Peran Utama |
| :--- | :--- | :--- |
| UI Framework | React 19 | Komponen deklaratif, `React.lazy`, `Suspense`, `useDeferredValue` |
| Language | TypeScript (Strict) | Keamanan tipe mutlak (`strict: true`, zero `any`) |
| Bundler | Vite | Build cepat, code-splitting per game, `base: './'` untuk dual hosting |
| Styling | Tailwind CSS + CSS Custom Properties | Token tema Light/Dark, utilitas layout responsif, Neo-Brutalist tactile UI |
| UI Motion | Framer Motion | Interruptible spring micro-interactions dan `layoutId` shared morphing |
| Rendering 2D | HTML5 Canvas 2D + Animated SVG | Simulasi 60-144 FPS, partikel Zero-GC, grafik prosedural, banner animasi `< 12 KB` |
| Audio | Web Audio API (Procedural Synth) | Efek suara, nada harmonis kombo, osiloskop, sequencer, dan ambient tanpa file MP3 |
| Routing | React Router (`HashRouter`) | Navigasi SPA aman di root domain maupun subpath GitHub Pages |
| Persistence | `localStorage` + Hardened Base64 Save | Penyimpanan progres, high score, preferensi, dan import/export slot Marathon |

## 3. Repository and Directory Structure

```text
/
├── public/
│   ├── staticwebapp.config.json       # CSP, security headers, SPA fallback Azure SWA
│   └── favicon.svg                    # Ikon vektor utama
├── docs/
│   └── specs/
│       ├── phase-a-01-20.md           # Blueprint game #01-#20
│       ├── phase-b-21-50.md           # Blueprint game #21-#50
│       ├── phase-c-51-60.md           # Blueprint game #51-#60 (termasuk flagship #60)
│       └── phase-d-61-70.md           # Blueprint game #61-#70 (10 Game Marathon)
├── src/
│   ├── main.tsx                       # Entry point React 19 + HashRouter + Theme init
│   ├── index.css                      # Tailwind directives + CSS design tokens + base rules
│   ├── app/
│   │   ├── App.tsx                    # Root routes (/ dan /play/:slug) + ErrorBoundary
│   │   ├── HubPage.tsx                # Beranda 70 game, Featured #1 pin, filter, fuzzy search
│   │   ├── PlayPage.tsx               # Dynamic loader React.lazy + Shell switcher
│   │   └── components/
│   │       ├── FuzzySearchBar.tsx     # Auto-search anti-typo, shortcut / & Ctrl+K
│   │       ├── GameCard.tsx           # Kartu Neo-Brutalist + Animated Banner SVG 16:9
│   │       ├── GameShell.tsx          # Frame standar game (HUD, audio, reduced motion, reset)
│   │       ├── ImmersiveShell.tsx     # Frame layar penuh + tombol melayang "<- Hub"
│   │       ├── SaveSlotModal.tsx      # Export/Import Base64 tervalidasi + konfirmasi reset
│   │       ├── CategoryFilterBar.tsx  # Filter kategori, durasi, favorit dengan layoutId
│   │       └── InstructionModal.tsx   # Panduan kontrol Desktop & Mobile + statistik game
│   ├── engine/
│   │   ├── security.ts                # Sanitasi teks, safeJsonParse, clampFinite, checksum
│   │   ├── saveManager.ts             # Envelope save Marathon, encode/decode Base64 aman
│   │   ├── fuzzySearch.ts             # Multi-layer scoring + Damerau-Levenshtein anti-typo
│   │   ├── useGameLoop.ts             # rAF delta-time clamped + auto-pause document.hidden
│   │   ├── useCanvas.ts               # ResizeObserver + DPR scaling + cleanup context
│   │   ├── particles.ts               # Zero-GC ParticlePool & FloatingTextPool
│   │   ├── juice.ts                   # Exponential damping, squash-stretch, shake, hit-stop
│   │   ├── motionPresets.ts           # Kurva Framer Motion (SPRING_SNAPPY, BOUNCY, EXPO)
│   │   ├── useSound.ts                # Web Audio synth, harmonic pitch-up, global mute
│   │   ├── useStorage.ts              # Safe localStorage wrapper (prefix pg70_, anti-quota crash)
│   │   ├── usePointer.ts              # Unified mouse/touch/swipe/drag helper
│   │   ├── mathUtils.ts               # Clamp, lerp, PRNG ber-seed, format angka/waktu/satuan
│   │   └── exportCanvasPng.ts         # Render/unduh kartu hasil & poster PNG 100% client-side
│   ├── registry/
│   │   ├── types.ts                   # Kontrak tipe ketat untuk metadata, registry, dan save
│   │   └── gamesRegistry.ts           # Pendaftaran 70 game dengan React.lazy()
│   └── games/
│       └── <slug>/
│           ├── meta.ts                # Metadata, kategori, durasi, keywords bilingual, flag
│           ├── banner.svg             # Animated SVG ringan (400x225, < 12 KB)
│           ├── data.ts / levels.ts    # Dataset statis / level / konten (jika ada)
│           ├── engine.ts / logic.ts   # Logika murni terpisah dari React UI
│           ├── components/            # Sub-komponen lokal agar setiap file < 300 baris
│           └── index.tsx              # Komponen default export untuk React.lazy()
├── index.html                         # Font Google + meta CSP kompatibel GitHub Pages
├── vite.config.ts                     # base: './', manualChunks optimal, strict assets
├── tsconfig.json                      # strict, noUnusedLocals, noUncheckedIndexedAccess
└── package.json                       # Dependensi minimal & skrip typecheck/build/audit
```

## 4. Modular Game Isolation and Lazy Loading

Setiap game berada di dalam `src/games/<slug>/` dengan kontrak ketat:
1. **Strict Isolation:** Game A **tidak boleh** mengimpor kode dari folder game B (`src/games/<other-slug>`). Seluruh utilitas bersama wajib masuk `src/engine/` atau `src/app/components/`.
2. **Code Splitting:** `src/registry/gamesRegistry.ts` mengimpor `meta` secara statis (ringan, hanya teks dan konfigurasi) dan `banner.svg` sebagai asset/URL ringan, sementara komponen game dimuat melalui `lazy(() => import('../games/<slug>/index.tsx'))`.
3. **File Size Discipline:** Setiap file sumber ditargetkan `< 300` baris. Game kompleks dipecah menjadi `data.ts`, `engine.ts`, sub-komponen visual (`*Canvas.tsx`, `*Svg.tsx`), dan orkestrator `index.tsx`.
4. **Build Order vs Display Order:**
   - **Urutan Pembangunan:** Dikerjakan satu per satu dari `#01` (paling ringan) sampai `#70` (paling berat/Marathon).
   - **Urutan Tampilan Hub Default:** Flagship `#60` (`size-of-space`) dipin sebagai **Featured #1** di atas atau posisi pertama daftar default via field `featuredOrder: 1` pada `GameMeta`, sementara game lain tetap terurut rapi atau dapat diurutkan berdasarkan nomor, kategori, durasi, dan pencarian.

## 5. Core Type Contracts (`src/registry/types.ts`)

```ts
export type GameCategory =
  | 'exploration'
  | 'experiment'
  | 'reflex'
  | 'puzzle'
  | 'physics'
  | 'sandbox'
  | 'marathon';

export type GameDuration = 'quick' | 'medium' | 'endless' | 'marathon';

export interface GameMeta {
  id: number;                        // 1..70 (urutan ringan -> berat)
  slug: string;                      // kebab-case, identik dengan nama folder
  title: string;                     // Nama utama yang tampil di kartu & header
  tagline: string;                   // Deskripsi ringkas 1 kalimat (jelas, bebas filler)
  category: GameCategory;
  duration: GameDuration;
  immersive: boolean;                // true -> ImmersiveShell, false -> GameShell
  supportsSaveExport: boolean;       // wajib true untuk #61-#70 (Marathon)
  featuredOrder?: number;            // 1 khusus flagship #60 size-of-space
  keywords: string[];                // 6-10 kata kunci ID + EN + sinonim + tema
  controls: {
    desktop: string[];
    mobile: string[];
  };
  bestScoreLabel?: string;           // Contoh: "Best WPM", "Max Depth", "Best Time"
}

export interface GameRegistryEntry {
  meta: GameMeta;
  bannerUrl: string;
  load: () => Promise<{ default: React.ComponentType }>;
}
```

## 6. Shared Engine Specification (`src/engine/`)

### 6.1 `security.ts`
Menyediakan pertahanan internal seluruh aplikasi:
- `sanitizeUserText(input: string, maxLen: number): string` menghapus control characters (`\u0000-\u001F`, `\u007F`), menormalisasi spasi berlebih jika diminta, dan memangkas panjang sesuai batas.
- `safeJsonParse<T>(raw: string): T | null` mem-parse JSON dengan reviver yang menolak kunci `__proto__`, `constructor`, dan `prototype` di seluruh kedalaman objek.
- `clampFinite(value: number, min: number, max: number, fallback: number): number` menolak `NaN`, `Infinity`, `-Infinity`, serta meng-clamp angka ke rentang valid.
- `computeChecksum(payload: string, schemaVersion: number): string` menghitung FNV-1a 32-bit/64-bit terikat `schemaVersion` dan salt internal untuk verifikasi integritas save.

### 6.2 `saveManager.ts`
Digunakan terutama oleh 10 game Marathon (`#61`-`#70`) serta game berprogres panjang:
- Membungkus state game ke `SaveEnvelope<T>` (`gameSlug`, `schemaVersion`, `savedAt`, `checksum`, `data`).
- `exportSaveCode(slug, schemaVersion, data)` meng-encode JSON ke Base64 UTF-8 yang aman disalin.
- `importSaveCode(code, slug, schemaVersion, validator)` memvalidasi panjang maksimal `65536` byte (64 KB), decode Base64 dalam `try/catch`, `safeJsonParse`, verifikasi `gameSlug`, `schemaVersion`, `checksum`, serta runtime validator/clamping per-field.

### 6.3 `fuzzySearch.ts`
Mesin pencarian klien anti-typo:
- Normalisasi lower-case, trim, dan batas input maksimal 80 karakter (`maxLength={80}`).
- Skoring multi-lapis: Exact (`+1000`), Prefix (`+800`), Substring (`+620`), Damerau-Levenshtein Distance (`+520` dikurangi penalti; toleransi edit 1 untuk 3-4 huruf, 2 untuk 5-8 huruf, 3 untuk >=9 huruf), Ordered Subsequence & Acronym (`+380`), Category/Duration match (`+250`).
- Menghasilkan skor, daftar segmen highlight, saran koreksi typo (`didYouMean`), dan Smart Fallback 4 game terdekat ketika 0 hasil exact.

### 6.4 `useGameLoop.ts`
Hook `requestAnimationFrame` dengan:
- Fixed/clamped `dt` (maksimum `0.05` detik per frame agar fisika tidak meledak saat lag atau tab berpindah).
- Auto-pause otomatis ketika `document.hidden === true` atau opsi `paused === true`.
- Cleanup `cancelAnimationFrame` dijamin saat unmount.

### 6.5 `useCanvas.ts`
Hook manajemen HTML5 Canvas 2D:
- `ResizeObserver` untuk menyesuaikan ukuran kanvas terhadap kontainer responsif Desktop & Mobile.
- Scaling `window.devicePixelRatio` (dibatasi maksimal `2` demi performa GPU mobile).
- Mengembalikan `canvasRef`, ukuran logis `{ width, height }`, dan helper pembersihan konteks.

### 6.6 `particles.ts`
Pool pre-allocated (Zero-GC) agar tidak memicu pause Garbage Collector di 60-144 FPS:
- `ParticlePool` dengan batas keras `MAX_PARTICLES = 150`. Preset efek: `confettiBurst`, `sparkImpact`, `rippleRing`, `smokeTrail`, `starDust`.
- `FloatingTextPool` untuk angka skor/damage/kombo (`+100`, `PERFECT!`, `-2s`) dengan kurva naik + fade-out.

### 6.7 `juice.ts`
Primitif game feel berbasis waktu nyata:
- `damp(curr, target, lambda, dt)` memakai exponential decay `curr + (target - curr) * (1 - Math.exp(-lambda * dt))`.
- `ScreenShake` terarah dengan decay 90-140ms dan amplitudo 2-6px (otomatis dinonaktifkan saat Reduced Motion aktif).
- `HitStop` timer 30-45ms untuk dampak kuat pada game aksi/fisika/RPG.
- `SquashStretch` spring ringan untuk deformasi skala `1.08 / 0.92 -> 1.0`.

### 6.8 `motionPresets.ts`
Konstanta transisi Framer Motion terpusat (`SPRING_SNAPPY`, `SPRING_BOUNCY`, `EASE_OUT_EXPO`) yang menghormati preferensi Reduced Motion global.

### 6.9 `useSound.ts`
Synthesizer Web Audio API tanpa aset audio eksternal:
- Lazy initialization `AudioContext` tepat pada interaksi pengguna pertama (mematuhi autoplay policy browser).
- Helper nada standar (`playClick`, `playSuccess`, `playError`, `playCombo(step)` dengan pitch harmonis $f_n = f_0 \cdot 2^{n/12}$, `playMilestone`, `playExplosion`).
- Sinkron dengan preferensi mute global di `localStorage` (`pg70_sound_muted`).

### 6.10 `useStorage.ts`
Wrapper `localStorage` defensif:
- Seluruh kunci menggunakan namespace prefix `pg70_` (contoh: `pg70_best_size-of-space`, `pg70_save_orbital-factory-idle`, `pg70_favorites`).
- Dilindungi `try/catch` agar aplikasi tetap berjalan normal di mode Incognito ketat atau saat `QuotaExceededError` terjadi, dengan fallback in-memory map sementara.

### 6.11 `usePointer.ts`
Abstraksi Pointer Events untuk Desktop & Mobile:
- Menyatukan mouse, sentuhan, drag, dan deteksi swipe 4 arah dengan ambang batas terkontrol.
- Mencegah scroll tak sengaja saat bermain di kanvas melalui `touch-action: none` hanya pada area permainan.

### 6.12 `mathUtils.ts`
Utilitas deterministik:
- `clamp`, `lerp`, `inverseLerp`, `remap`, `seededRandom` (Mulberry32 untuk Mode Harian seperti Wordle harian).
- Formatter konsisten: format Rupiah/USD, notasi ilmiah (`10^100`), suffix besar (`K`, `M`, `B`, `T`, ..., `Dc`), format jarak kosmik (`m`, `km`, `AU`, `LY`), serta durasi milidetik/jam.

### 6.13 `exportCanvasPng.ts`
Utilitas ekspor kartu pencapaian / struk / poster / sertifikat ke gambar PNG melalui Canvas 2D (`canvas.toBlob` -> object URL -> revoke segera setelah download selesai agar tidak terjadi memory leak).

## 7. Application Shell and Routing Flow

```mermaid
flowchart TD
    A["index.html + main.tsx (HashRouter)"] --> B["App.tsx (ErrorBoundary + Theme/Audio/Motion Context)"]
    B --> C["Route / -> HubPage.tsx"]
    B --> D["Route /play/:slug -> PlayPage.tsx"]
    C --> C1["FuzzySearchBar (useDeferredValue)"]
    C --> C2["CategoryFilterBar (layoutId)"]
    C --> C3["GameCard Grid (Featured #60 Pin + 70 Animated SVG Banners)"]
    D --> D1["Lookup gamesRegistry.ts by slug"]
    D1 --> D2{"meta.immersive?"}
    D2 -- "false" --> E["GameShell (Header, Controls, Sound, Motion, SaveSlotModal, Reset)"]
    D2 -- "true" --> F["ImmersiveShell (Full Viewport + Floating '<- Hub' + Compact HUD)"]
    E --> G["React.Suspense -> Lazy Game Component"]
    F --> G
```

## 8. Performance Budgets and Targets

| Metrik | Target | Strategi Pencapaian |
| :--- | :--- | :--- |
| Initial JS Bundle (Hub) | `< 280 KB` gzipped | `React.lazy()` untuk seluruh 70 game; vendor split terukur di `vite.config.ts` |
| Banner SVG per Game | `< 12 KB` | Vektor bersih, CSS `@keyframes` transform/opacity/stroke-dashoffset saja |
| Frame Rate Gameplay | `60-144 FPS` stabil | Exponential damping `dt`, Zero-GC particle pool, double `Uint8Array` buffer untuk grid besar |
| Memory Stability | Zero leak antar-pindah game | Wajib cleanup `rAF`, `setTimeout`, `setInterval`, `AudioContext`, event listener, dan Object URL |
| Search Latency | `0 ms` UI blocking | `useDeferredValue`, pre-normalized metadata index, panjang kueri dibatasi 80 karakter |
| Total Build Footprint | `<< 250 MB` (target `< 15 MB`) | Zero gambar raster berat, zero MP3/video, 100% vektor & prosedural |
