# PROGRESS

## Fragmen v2: rewrite dari nol

- **Fase aktif:** Fase 2-5, penulisan ulang 71 game. Batch 1 (flagship) sedang berjalan.
- **Total game target:** 3/71 tertulis (`size-of-space`, `the-deep-sea`, `kata-lima-huruf` selesai dan ter-commit; `campur`, `rhythm-pulse-tapper`, `kinetic-sand-sandbox` sedang ditulis subagent).
- **File terakhir di-push:** commit `feat(kata-lima-huruf)` dan `test(registry)`.
- **Status gate:** tsc 0 error (folder siap), build lulus, unit 12/12, e2e 18/18, npm audit --omit=dev 0 vuln, lint:slop bersih, check:csp sinkron, check:contrast lulus, check:assets lulus.
- **Tugas persis berikutnya:** selesaikan batch 1 (8 flagship), satu game satu subagent, satu game satu commit, lalu batch 2-7.

### Fase 0, Fondasi

- [x] Design system: `tokens.css`, `base.css`, `utilities.css`, `layout.css`, `home.css`, `shell.css`, `ui.css`, `misc.css`, `index.css`, `fonts.ts`
- [x] Engine: `math`, `random`, `format`, `loop`, `canvas`, `input`, `audio`, `sound`, `save`, `storage`, `motion`, `perf`
- [x] Lib: `sanitize`, `env`, `analytics`, `useVisit`
- [x] Registry: `types`, `categories`, `gamesRegistry` (71 entri, lazy loader per game)
- [x] Provider: `AppProvider`, `SaveProvider`, `ToastProvider`, `SmoothScroll`
- [x] UI: `Button`, `Card`, `Chip`, `Field`, `Slider`, `Modal`, `Toast`, `Tooltip`
- [x] Layout: `Header`, `BottomNav`, `Footer`, `SkipLink`, `SoonPage`
- [x] Game kit: `GameStage`, `GameHud`, `GameOver`, `PauseButton`, `ControlHint`, `GameCard`
- [x] Shell: `ShellTopBar`, `StudioShell`, `ImmersiveShell`, `ReaderShell`
- [x] App: `router`, `AppLayout`, `App`, `main.tsx`, halaman stub (Meja, Arsip, Koleksi, Game, Kamu, Papan, Tentang, Kredit, 404)
- [x] Build: `vite.config.ts`, `tsconfig.json`, `package.json`, `index.html`, `.env.example`, `.gitignore`, `knip.json`
- [x] Brand: mark, wordmark, mask, favicon (svg/ico/png), apple touch, OG 1200x630, `manifest.webmanifest`, `robots.txt`
- [x] CI: `ci.yml`, `deploy-pages.yml` (base `/Fragmen/`), `staticwebapp.config.json`
- [x] Scripts: `check-slop`, `check-csp`, `check-contrast`, `gen-brand`, `audit-all`, `commit-one.ps1`
- [x] Test: `tests/unit/engine.test.ts`, `tests/e2e/smoke.spec.ts`, `playwright.config.ts`
- [x] Hapus seluruh kode v1: `src/games`, `src/app` lama, `src/engine` lama, `public/images`, dokumen root lama, `docs/specs`

### Fase 1, Aset (selesai)

- [x] `.env` lokal dengan `UNSPLASH_KEY` (tidak berawalan `VITE_`, di-ignore git)
- [x] `src/data/asset-requests.json` (78 permintaan Unsplash: 64 cover, 14 hero) dan `commons-requests.json` (31 permintaan Wikimedia/NASA)
- [x] `scripts/lib/assets.mjs`, `scripts/lib/commons-sources.mjs`, `scripts/lib/procedural-cover.mjs`
- [x] `scripts/fetch-unsplash.mjs` (hotlink, ixid dipertahankan, kredit + UTM, batas 40 per run), `scripts/fetch-commons.mjs` (lisensi CC0/PD/CC BY/CC BY-SA, tolak NC/ND, judul Commons kurasi eksplisit, fallback SVG prosedural)
- [x] `scripts/optimize-images.mjs`, `scripts/check-assets.mjs`, `scripts/gen-asset-map.mjs`, `scripts/gen-credits.mjs`, `scripts/gen-sitemap.mjs`
- [x] `src/data/assets.manifest.json` (78 Unsplash + 31 Commons/NASA), `src/data/credits.json`, `src/data/assetMap.json`
- [x] `public/images/`: 31 WebP (covers/heroes/details), semua di bawah 180 KB, total 2,74 MB
- [x] Runtime: `src/lib/assets.ts` (URL Unsplash ber-ixid, hotlink, srcSet), `src/lib/useGameAsset.ts`, `src/lib/credits.ts`
- [x] UI: `GameCard` pakai sampul asli + fallback inisial, `GameHero` di shell studio, `CreditsPage` nyata, `GamePage` memilih shell sesuai `meta.shell`
- [x] `npm run check:assets` lulus: 71 slug bersampul, 78/78 Unsplash, 31/31 Commons/NASA

### Fase 2-5, Game (0/71)

Batch mengikuti `plan/games/_INDEX.md`: B1 8, B2 8, B3 10, B4 9, B5 12, B6 13, B7 11. Satu game satu subagent, satu game satu commit.

### Gate akhir per tahap

- [ ] `npm run typecheck`
- [ ] `npm run build`
- [ ] `npm audit --omit=dev`
- [ ] `npm run lint:slop`
- [ ] `npm run test:unit`
- [ ] `npm run test:e2e`
