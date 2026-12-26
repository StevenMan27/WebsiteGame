---
name: fragmen-audit
description: Alur audit keamanan dan kualitas Fragmen. Jalankan gitleaks, trivy, semgrep, knip, tsc, build, lalu codeql di akhir. Berhenti di kegagalan pertama dan laporkan ringkas tanpa em dash.
license: MIT
---

# Fragmen Audit

Alur audit resmi proyek Fragmen. Dipanggil sebelum rilis, setelah batch game, atau saat user minta audit.

## Urutan (fail-fast)

| # | Tool | Perintah | Gagal jika |
|---|---|---|---|
| 1 | gitleaks | `gitleaks git --no-banner --redact .` | ada secret terdeteksi |
| 2 | trivy | `trivy fs --scanners vuln,secret,misconfig --quiet .` | ada CRITICAL/HIGH |
| 3 | semgrep | `semgrep scan --config p/typescript --config p/react --error --quiet src` | ada temuan ERROR |
| 4 | knip | `npx knip --no-progress` | ada export/file mati yang belum di-whitelist |
| 5 | tsc | `npx tsc --noEmit` | ada error tipe |
| 6 | build | `npm run build` | build gagal |
| 7 | codeql | hanya di akhir fase, lihat skill `codeql` | ada temuan high |

Script pembungkus: `npm run audit:all` (menjalankan 1 sampai 6).

## Kontrak

1. Berhenti di kegagalan pertama. Jangan lanjut ke tool berikutnya.
2. Laporkan maksimal 10 temuan per tool: file, baris, aturan, satu kalimat dampak.
3. Tanpa em dash, tanpa emoji.
4. Temuan yang dianggap false positive diverifikasi dengan skill `fp-check` sebelum diabaikan.
5. Secret asli: rotasi key dulu, baru bersihkan riwayat.

## Per tool

### gitleaks

- `npm run audit:secrets`
- Baseline: `.gitleaksignore` hanya untuk false positive dengan alasan.
- `UNSPLASH_KEY` tidak boleh berawalan `VITE_`.

### trivy

- `npm run audit:sec`
- Cakupan: dependency npm, file misconfig (Dockerfile, workflow), secret.
- Cache lokal: `TRIVY_CACHE_DIR` di temp.

### semgrep

- `npm run audit:sast`
- Ruleset: `p/typescript`, `p/react`, `p/owasp-top-ten`.
- Aturan khusus proyek di `rules/semgrep/` bila ada.

### knip

- `npm run lint:dead`
- Entry: `src/main.tsx`, plugin vite, vitest.
- File stub game yang belum dipakai didaftarkan di `knip.json` sampai game selesai.

### codeql

- Jalankan hanya di akhir fase, database di `codeql-db/` (gitignored).
- `codeql database create codeql-db --language javascript-typescript --source-root .`
- `codeql database analyze codeql-db javascript-typescript-security-and-quality.qls --format=sarif-latest --output=codeql.sarif`

## Hasil

Catat ringkasan di `docs/AUDIT_BASELINE.md`: tanggal, commit, jumlah temuan per tool, daftar yang di-whitelist beserta alasan.
