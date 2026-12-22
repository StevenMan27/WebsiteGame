# Security Architecture and Hardening Standard

## 1. Client-Side Threat Model

Meskipun platform ini berjalan **100% client-side (zero backend, zero database, zero auth)**, aplikasi web interaktif berskala 70 game tetap menghadapi permukaan serangan nyata di browser pengguna:

| Ancaman | Vektor Risiko | Mitigasi Utama |
| :--- | :--- | :--- |
| DOM XSS & Script Injection | Input teks pengguna, string Save Import, atau SVG berbahaya | React JSX escaping, `sanitizeUserText`, strict CSP, pelarangan mutlak sink berbahaya |
| Prototype Pollution | Parsing JSON dari Base64 Save Import di 10 game Marathon | `safeJsonParse()` menolak `__proto__`, `constructor`, `prototype` di seluruh level objek |
| Save Corruption & Tampering | Manipulasi manual kode Base64 (`NaN`, `Infinity`, nilai negatif, payload raksasa) | Cap 64 KB, FNV-1a/SHA-256 checksum terikat `schemaVersion`, runtime schema validation + `clampFinite()` |
| ReDoS (Regex Denial of Service) | Input panjang di `the-password-game` atau `fuzzySearch.ts` | Larangan nested quantifiers, `maxLength` ketat, validasi iteratif linear $O(n)$ |
| Client-Side DoS / Tab Freeze | Loop partikel tak terbatas, raycast cermin berputar, flood-fill rekursif | `MAX_PARTICLES = 150`, raycast cap 64 + visited `Set`, stack-based iterative flood-fill, clamped `dt` |
| Clickjacking & MIME Sniffing | Embed halaman ke iframe pihak ketiga atau eksekusi konten salah MIME | `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` |
| Storage Crash | Mode Incognito ketat atau `localStorage` penuh (`QuotaExceededError`) | Wrapper terpusat `useStorage.ts` (prefix `pg70_`, `try/catch`, fallback memori) |
| Supply Chain & Secret Exposure | Dependensi rentan atau kredensial tidak sengaja ter-commit | Dependensi minimal, `npm audit --omit=dev`, `.env*` di `.gitignore`, zero PII/secrets |

## 2. Zero XSS and Zero Dynamic Code Execution (Absolute Rules)

Konstruksi berikut **DILARANG MUTLAK** di seluruh file `src/`, `public/`, dan `index.html`:
- `dangerouslySetInnerHTML`
- `innerHTML`, `outerHTML`, `insertAdjacentHTML`
- `document.write`, `document.writeln`
- `eval()`, `new Function()`
- `setTimeout("...")` atau `setInterval("...")` berbasis string
- URL dengan skema `javascript:`, `vbscript:`, atau `data:text/html`

### 2.1 User Input Sanitization (`src/engine/security.ts`)
Seluruh teks dari pengguna **WAJIB** dirender lewat JSX escaping standar React dan melewati `sanitizeUserText(input, maxLen)`:

```ts
export function sanitizeUserText(input: string, maxLen: number): string {
  // Hapus ASCII control chars (U+0000..U+001F dan U+007F) agar tidak merusak log/UI
  const stripped = input.replace(/[\u0000-\u001F\u007F]/g, '');
  return stripped.trim().slice(0, Math.max(0, maxLen));
}
```

Titik input wajib disanitasi beserta batas panjang keras:

| Lokasi / Game | Field Input | `maxLength` |
| :--- | :--- | :---: |
| `FuzzySearchBar.tsx` | Kueri pencarian Hub | `80` |
| `#01 progress-bars` | Nama target countdown pribadi | `48` |
| `#18 life-in-weeks` | Label milestone minggu | `64` |
| `#28 design-next-phone` | Nama produk saat Keynote Launch | `40` |
| `#59 the-password-game` | Input password (tanpa trim agar spasi terhitung) | `512` |
| `#68 netrunner-cyber-campaign` | Perintah terminal | `96` |
| `SaveSlotModal.tsx` | String Base64 Save Import | `65536` |

Catatan khusus `#59 the-password-game`: gunakan `sanitizeControlCharsOnly(input, 512)` (hapus control characters dan potong di 512 tanpa mengubah spasi yang sah).

### 2.2 SVG Hardening Rules
Seluruh file `banner.svg` dan komponen `*Svg.tsx` **DILARANG** mengandung:
- Elemen `<script>`
- Elemen `<foreignObject>`
- Elemen `<image href="http://...">` atau `<image href="https://...">` (sumber eksternal)
- Atribut event inline seperti `onload`, `onerror`, `onclick`, `onmouseover` dalam markup SVG mentah

## 3. Hardened Base64 Save Import/Export (`saveManager.ts` + `security.ts`)

Seluruh game Marathon (`#61`-`#70`) dan game dengan fitur export/import save wajib memakai pipeline verifikasi 6 tahap berikut:

1. **Pre-Decode Size Limit:** Tolak string jika panjang `> 65536` byte (64 KB) sebelum proses decode Base64 dijalankan.
2. **Safe Base64 & UTF-8 Decode:** Bungkus `atob` / `TextDecoder` di dalam `try/catch`; tolak karakter non-Base64 atau UTF-8 rusak.
3. **Anti-Prototype Pollution JSON Parse (`safeJsonParse`):**
   ```ts
   const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

   export function safeJsonParse<T>(raw: string): T | null {
     try {
       const parsed: unknown = JSON.parse(raw, (key, value) => {
         if (FORBIDDEN_KEYS.has(key)) {
           return undefined;
         }
         return value;
       });
       if (parsed === null || typeof parsed !== 'object') {
         return null;
       }
       return parsed as T;
     } catch {
       return null;
     }
   }
   ```
4. **Envelope Verification:** Pastikan objek hasil parse memiliki `gameSlug === expectedSlug`, `schemaVersion === expectedSchemaVersion`, `typeof savedAt === 'number'`, dan `typeof checksum === 'string'`.
5. **Integrity Checksum:** Hitung ulang checksum atas serialisasi deterministik `data` yang diikat dengan `gameSlug`, `schemaVersion`, dan internal salt aplikasi (FNV-1a 64-bit / dual 32-bit hex atau Web Crypto SHA-256). Jika tidak cocok, tolak impor dengan pesan error ramah pengguna tanpa mengubah state aktif.
6. **Runtime Schema Validation & Numeric Clamping:** Setiap angka dalam save divalidasi melalui `clampFinite`:
   ```ts
   export function clampFinite(
     value: unknown,
     min: number,
     max: number,
     fallback: number
   ): number {
     if (typeof value !== 'number' || !Number.isFinite(value)) {
       return fallback;
     }
     return Math.min(max, Math.max(min, value));
   }
   ```
   Semua nilai `NaN`, `Infinity`, `-Infinity`, atau angka negatif ilegal pada resource, level, koordinat, dan inventaris otomatis ditolak atau dikembalikan ke rentang aman.

## 4. Anti-ReDoS and Anti-Client-DoS

### 4.1 Anti-ReDoS
- Dilarang menulis regular expression dengan **nested quantifiers** (contoh berbahaya: `(a+)+`, `(\w+\s?)*`, `(.+)+$`) atau backtracking eksponensial.
- Pada `#59 the-password-game`, setiap dari 20 aturan wajib memakai pengecekan string linear $O(n)$, tabel lookup `Set`/`Map`, atau regex datar tanpa grup bersarang.
- Pada `fuzzySearch.ts`, Damerau-Levenshtein dibatasi pada token pendek hasil pemotongan kueri maks 80 karakter dengan batas lebar matriks tetap.

### 4.2 Bounded Computation & Loop Caps
- `MAX_PARTICLES = 150` pada `src/engine/particles.ts`.
- `#19 printing-money`: maks `80` objek lembar uang aktif bersamaan.
- `#29 stimulation-clicker`: maks `60` partikel chaos aktif bersamaan.
- `#37 laser-mirror-labyrinth`: raycast BFS maks `64` segmen per frame + `Set<string>` dengan kunci `"x,y,dx,dy"` untuk memutus siklus pantulan cermin tak hingga.
- `#24 minesweeper-tactical` & `#45 pixel-canvas-animator`: flood-fill wajib **iteratif berbasis array stack/queue**, dilarang rekursi mendalam.
- `#51 double-pendulum-chaos`: RK4 wajib fixed clamped `dt` (`<= 0.05s`) dan cap jejak maks `600` titik.
- `#57 static-alchemy-lab`: validasi keterjangkauan resep memakai BFS dengan `visited: Set<string>`.
- `#62 abyssal-rogue-crawler`: validasi konektivitas tangga lantai memakai BFS dengan batas iterasi eksplisit.

## 5. Safe Local Storage, Supply Chain, and Zero Secrets

1. **Namespaced Storage (`src/engine/useStorage.ts`):**
   - Semua kunci `localStorage` wajib diawali prefix `pg70_` (misal `pg70_best_<slug>`, `pg70_save_<slug>`, `pg70_theme`, `pg70_sound_muted`, `pg70_reduced_motion`).
   - Dilarang memanggil `localStorage.getItem` / `setItem` langsung di dalam komponen game; wajib melalui `useStorage.ts` yang menangani `SecurityError` (Incognito/sandboxed iframe) dan `QuotaExceededError`.
2. **Supply Chain Hygiene:**
   - Jaga daftar `dependencies` tetap seminimal mungkin (React, React DOM, React Router, Framer Motion, Lucide Icons — bila dipakai).
   - Jalankan `npm audit --omit=dev` pada akhir Fase 1 dan sebelum rilis besar; zero vulnerability tingkat `high` atau `critical`.
3. **Zero Secrets & Zero PII:**
   - Tidak ada API key, token, password, atau data pribadi di repositori.
   - `.gitignore` wajib mengecualikan `.env`, `.env.*`, `dist/`, `node_modules/`, dan file lokal sementara.

## 6. Strict HTTP Security Headers and Dual-Hosting CSP

### 6.1 Azure Static Web Apps (`public/staticwebapp.config.json`)

```json
{
  "navigationFallback": {
    "rewrite": "/index.html",
    "exclude": ["/assets/*", "/*.svg", "/*.ico", "/*.png", "/manifest.json"]
  },
  "globalHeaders": {
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
  },
  "mimeTypes": {
    ".svg": "image/svg+xml",
    ".json": "application/json"
  }
}
```

### 6.2 GitHub Pages Compatibility (`index.html`)
Karena GitHub Pages tidak mendukung custom HTTP response headers, tambahkan `<meta>` CSP kompatibel di `index.html` (tanpa direktif `frame-ancestors` yang tidak didukung pada tag `<meta>`):

```html
<meta
  http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests"
/>
```

Catatan penting:
- `script-src 'self'` melarang inline `<script>` di `index.html`. Seluruh inisialisasi tema/React harus berasal dari modul eksternal berbundel Vite (`<script type="module" src="/src/main.tsx">`).
- `img-src 'self' data: blob:` dan `media-src 'self' blob:` memungkinkan export PNG dari Canvas 2D dan render SVG aman tanpa membuka akses ke host eksternal.

## 7. Security Audit Checklist (Mandatory Before Marking `[x] SELESAI`)

Jalankan pengecekan ini di setiap finalisasi game (Sub-Agen E):
1. [ ] Nol kemunculan `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval(`, `new Function`, atau `javascript:` di folder game target.
2. [ ] Seluruh input teks pengguna dibatasi `maxLength` dan melewati `sanitizeUserText` / sanitasi control-char.
3. [ ] `banner.svg` dan semua `*Svg.tsx` bebas `<script>`, `<foreignObject>`, URL eksternal, dan atribut event inline mentah.
4. [ ] Tidak ada akses langsung `localStorage` di luar `src/engine/useStorage.ts`.
5. [ ] Tidak ada regex dengan nested quantifiers; semua loop fisika/graf/partikel memiliki cap eksplisit.
6. [ ] Jika game memiliki import/export save (`supportsSaveExport: true`), pipeline memakai `saveManager.ts` + `safeJsonParse` + checksum + `clampFinite`.
7. [ ] Tidak ada `Object URL` yang bocor setelah download PNG (`URL.revokeObjectURL` terpanggil).
