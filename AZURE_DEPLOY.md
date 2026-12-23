# Dual-Hosting Deployment Guide (Azure Static Web Apps and GitHub Pages)

## 1. Dual-Hosting Architecture Overview

Hasil build statis Vite (`dist/`) dirancang agar **100% portabel** tanpa backend, tanpa API server, dan tanpa penyesuaian kode saat berpindah antar platform hosting:

| Target Hosting | Kuota / Paket | Routing | Security Headers | Asset Path |
| :--- | :--- | :--- | :--- | :--- |
| **Microsoft Azure Static Web Apps** (Primary) | Free Tier (100 GB/bulan, 250 MB storage) | `HashRouter` + `navigationFallback` | Penuh via `public/staticwebapp.config.json` | Relative `base: './'` |
| **GitHub Pages** (Secondary) | Gratis (root atau `/<repo>/`) | `HashRouter` (`#/play/<slug>`) | `<meta http-equiv="Content-Security-Policy">` di `index.html` | Relative `base: './'` |

## 2. Azure Static Web Apps Configuration (`public/staticwebapp.config.json`)

File ini akan disalin Vite secara otomatis ke `dist/staticwebapp.config.json` saat `npm run build`:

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

## 3. Vite and HTML Dual-Hosting Configuration

### 3.1 `vite.config.ts`
- Wajib menyetel `base: './'` agar semua aset hasil bundle (JS, CSS, SVG banner) tetap terpecahkan dengan benar baik pada root domain Azure SWA (`https://<app>.azurestaticapps.net/`) maupun subpath GitHub Pages (`https://<user>.github.io/WebsiteGame/`).
- Pisahkan vendor inti (`react`, `react-dom`, `react-router-dom`, `framer-motion`) ke chunk terkelola sambil membiarkan seluruh 70 game terpecah otomatis lewat `React.lazy()`.

### 3.2 `index.html` (GitHub Pages CSP Fallback)
Sertakan tag `<meta>` CSP kompatibel (tanpa direktif `frame-ancestors` karena browser mengabaikan `frame-ancestors` di dalam `<meta>`):

```html
<meta
  http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests"
/>
```

## 4. Deploying to Microsoft Azure Static Web Apps (Free Tier)

### 4.1 Pengaturan di Azure Portal
1. Buat resource baru **Static Web App** di Azure Portal dengan paket **Free (For hobby or personal projects)**.
2. Hubungkan ke repositori GitHub `StevenMan27/WebsiteGame` pada branch `phase-0-foundation`.
3. Isi parameter Build Details:
   - **Build Presets:** `Custom`
   - **App location:** `/`
   - **Api location:** *(kosongkan)*
   - **Output location:** `dist`
4. Azure akan membuat token deploy dan menyimpannya otomatis di GitHub Repository Secrets (`AZURE_STATIC_WEB_APPS_API_TOKEN_*`). **Jangan pernah** menyalin token ini ke file mana pun di dalam repositori.

### 4.2 Optimasi Kuota CI dengan `[skip ci]`
GitHub Actions secara bawaan melewati workflow `push` jika pesan commit mengandung `[skip ci]`.
- Commit file perantara (Fase 0, file parsial Fase 1, file perantara game) menyertakan `[skip ci]` sehingga tidak memicu build Azure berulang kali.
- Commit finalisasi Fase 1 dan commit registrasi akhir setiap game menghapus `[skip ci]`, sehingga Azure SWA otomatis mem-build dan menayangkan versi baru yang sudah lulus `npm run typecheck && npm run build`.

## 5. Deploying to GitHub Pages

Untuk menayangkan artefak yang sama di GitHub Pages:
1. Buka **Settings -> Pages** di repositori GitHub dan pilih **Source: GitHub Actions**.
2. Jalankan workflow build standar:
   - `npm ci`
   - `npm run typecheck`
   - `npm run build`
   - Upload direktori `dist/` dengan `actions/upload-pages-artifact` dan deploy dengan `actions/deploy-pages`.
3. Karena aplikasi memakai `HashRouter` (`#/`, `#/play/<slug>`) dan `base: './'`, refresh halaman pada URL `#/play/size-of-space` tidak akan pernah menghasilkan 404 pada GitHub Pages.

## 6. Local Production Build Verification

Sebelum rilis atau deploy, uji hasil build produksi secara lokal:

```bash
npm run typecheck
npm run build
npm run preview
```

## 7. Post-Deploy Verification Checklist

1. [ ] Halaman Hub terbuka tanpa error konsol dan tanpa pelanggaran Content-Security-Policy.
2. [ ] Response header di Azure SWA memuat `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, dan `Permissions-Policy`.
3. [ ] Semua `banner.svg` ter-render dengan MIME `image/svg+xml` dan animasi CSS berjalan mulus.
4. [ ] Direct URL `#/play/size-of-space` terbuka langsung tanpa 404 setelah hard refresh.
5. [ ] Ukuran initial bundle Hub `< 280 KB` gzipped dan total direktori `dist/` jauh di bawah batas 250 MB Azure Free Tier.
6. [ ] Web Audio aktif setelah klik pertama dan tidak ada request jaringan keluar selain Google Fonts.
7. [ ] Mode Incognito tetap berjalan mulus tanpa uncaught exception pada `localStorage`.
