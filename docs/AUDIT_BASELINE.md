# Audit Baseline

Commit dasar: `3be0180`. Tanggal: 2026-12-26. Branch: `phase-0-foundation`.

## Tool terpasang

| Tool | Versi | Lokasi |
|---|---|---|
| gitleaks | 8.30.1 | `C:\Users\Steven\.local\bin\gitleaks.exe` |
| trivy | 0.77.0 | `C:\Users\Steven\.local\bin\trivy.exe` |
| semgrep | 1.190.0 | `C:\Users\Steven\.local\bin\semgrep.exe` |
| gh | 2.108.0 | `C:\Users\Steven\.local\bin\gh.exe` |
| repomix | global npm | `%APPDATA%\npm\repomix.cmd` |
| knip + @knip/mcp | devDependencies | `node_modules` |
| serena | 2.1.0 | `C:\Users\Steven\.local\bin\serena.exe` |
| pr-agent | uv tool | `C:\Users\Steven\.local\bin\pr-agent.exe` |
| image-search-mcp | uv tool | `C:\Users\Steven\.local\bin\image-search-mcp.exe` |
| python | 3.13.15 | `C:\Users\Steven\AppData\Local\Programs\Python\Python313` |

## Hasil awal (sebelum rewrite)

| Tool | Hasil | Catatan |
|---|---|---|
| gitleaks | 2 temuan, keduanya false positive | Nama key localStorage `pg70_favorites` dan `pg70_sound_muted` di commit `856f4a9` dan `faa4a43`. Di-whitelist di `.gitleaksignore`. |
| trivy | 0 vulnerability, 0 secret, 0 misconfig | Cache di temp. |
| semgrep | 0 temuan | Ruleset `p/typescript`, `p/react`, `p/owasp-top-ten`. |
| knip | 3 unused files, 2 unused devDeps, 4 unlisted binaries, 185 unused exports, 52 unused exported types, 1 duplicate export | Semua di kode lama yang akan dihapus total saat rewrite. |
| tsc | 0 error | — |
| build | lulus, 2.04s | — |
| npm audit --omit=dev | 0 vulnerabilities | — |

## Whitelist

| File | Alasan |
|---|---|
| `.gitleaksignore` | Dua nama key localStorage di atas, bukan secret. |
| `knip.json` | Entry `src/main.tsx`, project `src/**/*.{ts,tsx}`. Stub game yang belum selesai akan didaftarkan sementara. |

## CodeQL

Belum dijalankan. Dijadwalkan di akhir Fase 8 sesuai `fragmen-audit`.
