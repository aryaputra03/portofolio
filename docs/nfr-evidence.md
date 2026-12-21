# Bukti Verifikasi NFR (`NFR-01` s.d. `NFR-12`)

**Fase:** Fase 8 — Hardening: SEO, Performa, A11y, Keamanan (`P8-T01`–`P8-T09`)  
**Tanggal verifikasi lokal:** 22 Desember 2026  
**Keputusan penyimpanan:** Salinan utama di `docs/nfr-evidence.md`, disinkronkan ke `portfolio-api/docs/` dan `portfolio-web/docs/` (lihat `docs/decisions.md` D7).

> **Catatan kejujuran verifikasi:** Bukti yang tercantum "Terverifikasi lokal" benar-benar dijalankan dan lulus di mesin ini. Item yang membutuhkan deploy cloud (`P1-T10`, `P4-T09`) atau instalasi Chromium/Playwright/Lighthouse ditandai **Menunggu eksternal / CI** dan tidak diklaim selesai.

---

## Ringkasan Status NFR

| ID | Target | Bukti Lokal Terverifikasi | Status / Tindak Lanjut |
|----|--------|---------------------------|------------------------|
| **NFR-01** | LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1, Lighthouse ≥ 90 | Konfigurasi `portfolio-web/lighthouserc.json` + job Lighthouse CI di `.github/workflows/ci.yml`; gambar cover memakai `aspect-video`, `decoding="async"`, `loading="lazy"`; bundle awal CSS `22,81 kB` (gzip `5,51 kB`), JS `357,18 kB` (gzip `110,21 kB`). | **Menunggu CI / Chrome** — jalankan Lighthouse CI di GitHub Actions / produksi setelah push (`P0-T07`). |
| **NFR-02** | Lazy loading `/lab` dan `/admin` | `scripts/check-bundle.ts` lulus: `index-BavVvfxF.js` terisolasi dari `LabPage-SfVMBVOt.js` (`14,33 kB`, gzip `3,74 kB`) dan `AdminApp-CnMlKrGW.js` (`46,54 kB`, gzip `10,16 kB`). | **Terverifikasi lokal** (otomatis di `npm run build`). |
| **NFR-03** | p95 ≤ 300 ms halaman statis/CDN; cache API | `PublicCacheHeaders` (`s-maxage=60, stale-while-revalidate=300` + ETag `304`), snapshot fallback + `ApiStatusNotice` 2s, 18 halaman statis ter-prerender di `dist/`. | **Terverifikasi lokal**; uji latensi CDN & cold start nyata menunggu `P1-T10` & `P4-T09`. |
| **NFR-04** | Single-admin Argon2/bcrypt, cookie `HttpOnly`/`Secure`/`SameSite` | `config/session.php`: `http_only=true`, `same_site=lax`, `secure` default `true` saat `APP_ENV=production`; `AdminSecurityTest` (401 di 24 rute admin + CSRF 419). | **Terverifikasi lokal** (47/47 PHPUnit, 459 assertions). |
| **NFR-05** | Brute-force guard 5/15 menit & pesan generik | `AdminSecurityTest::test_login_locks_out_after_5_failed_attempts_per_ip_and_email` & generic `401 Invalid credentials.` lulus; header `Retry-After` pada `429`. | **Terverifikasi lokal**. |
| **NFR-06** | Honeypot, rate limit 5/jam, sanitasi XSS/SQLi, retensi 12 bulan | `HoneypotTest`, `DedupeTest`, `RateLimitTest`, `InquiryTest`, `MarkdownView.test.tsx`, `prerender.test.ts` (escape XSS + drop `restricted` fields), `PrivacyPage.test.tsx`. `grep` mengonfirmasi tabel `inquiries` **tidak** punya kolom IP mentah (`ip_address` hanya ada di tabel `sessions` Laravel untuk sesi admin). | **Terverifikasi lokal**. |
| **NFR-07** | Uptime ≥ 99,5% (CDN) & backup ≥ 1×/minggu | Ekspor JSON/CSV terautentikasi (CSV formula-injection escaped) di `Admin\ExportController` + UI `SettingsPage.tsx`; prosedur mingguan & restore drill di `portfolio-api/docs/backup-checklist.md`. | **Menunggu eksternal** — setup monitor UptimeRobot `/api/v1/health` & cek snapshot DB setelah `P1-T10`. |
| **NFR-08** | WCAG 2.1 AA, keyboard, ARIA, `prefers-reduced-motion` | Rasio kontras token `DESIGN_TOKENS.md` ≥ 4,5:1 (terverifikasi Fase 0); `LabPage.test.tsx`, `RangeControl`, `SkipLink`, `LanguageToggle` ARIA, `e2e/a11y.spec.ts` (termasuk dukungan `@axe-core/playwright`). | **Parsial lokal** — eksekusi axe/browser menunggu instalasi `@axe-core/playwright` + Chromium / CI. |
| **NFR-09** | Prerender D1, OG/Twitter, `sitemap.xml`, `robots.txt`, canonical `SITE_URL`, `hreflang` + `x-default` | `src/lib/seo/meta.ts` + `useSeoMeta` di semua halaman; `/admin/*` & `404` memakai `noindex, nofollow`; `scripts/prerender.ts` menghasilkan 18 HTML routes, `sitemap.xml`, dan `robots.txt` dari `SITE_URL`. Lulus `meta.test.ts`, `prerender.test.ts`, dan inspeksi `dist/en/projects/placeholder-control-system-nda/index.html`. | **Terverifikasi lokal**; validasi **LinkedIn Post Inspector & debugger X (`P8-T09`)** menunggu deploy publik (`P1-T10`, `P4-T09`). |
| **NFR-10** | Chrome/Safari/Firefox/Edge; 360–1920 px tanpa overflow | Grid responsif + `overflow-x: clip`; matriks `playwright.config.ts` (`chromium`, `firefox`, `webkit`) & test viewport 360/768/1280/1440 px di `e2e/a11y.spec.ts`. | **Menunggu CI / browser** — Playwright browsers belum terpasang lokal. |
| **NFR-11** | Analitik privacy-first tanpa cookie banner | `AnalyticsHost.tsx` memuat `@vercel/analytics/react` secara deferred hanya pada build produksi (`import.meta.env.PROD`). | **Terverifikasi lokal**; verifikasi event live menunggu deploy Vercel (`P4-T09`). |
| **NFR-12** | Log terstruktur tanpa PII; audit dependensi & secret | `AssignRequestId` + `JsonFormatter` ke `stderr` hanya mencatat `request_id`, `method`, `route`, `status`, `duration_ms`; **audit Composer: 0 advisories** (setelah patch upgrade Laravel 13.48.0, Symfony 8.2.2, Guzzle 8.8.1); **audit NPM produksi: 0 vulnerabilities** (`--omit=dev --audit-level=high`); **secret scan lulus** di kedua repo dan ditambahkan ke CI. | **Terverifikasi lokal** (lihat catatan devDependency di bawah). |

---

## Detail Audit Dependensi & Keamanan (`P8-T04`, `P8-T05`)

### `portfolio-api` (`composer audit --locked`)
- **Sebelum Fase 8:** 34 advisories (8 high, 21 medium, 5 low) pada `guzzlehttp/guzzle`, `laravel/framework`, `symfony/error-handler`, `symfony/http-foundation`, `symfony/http-kernel`, `symfony/mailer`, `symfony/mime`, dan `symfony/routing`.
- **Tindakan:** Patch upgrade terkontrol (22 update, 0 removal): `laravel/framework` `v13.45.0 → v13.48.0`, `guzzlehttp/guzzle` `8.6.4 → 8.8.1`, `symfony/*` `v8.2.0 → v8.2.2`.
- **Sesudah Fase 8:** `No security vulnerability advisories found.` (**0 advisories**).
- **PHPUnit setelah upgrade:** `47/47 passed, 459 assertions` (SQLite), Pint passed, `config:cache` & `route:cache` passed.

### `portfolio-web` (`npm audit`)
- **Dependensi produksi (`npm audit --omit=dev --audit-level=high`):** `found 0 vulnerabilities`.
- **Dependensi dev (tidak masuk bundle produksi):** 3 advisory (`@vitest/mocker` moderate, `tinypool` critical, `vitest` critical) pada `vitest` `3.x` yang membutuhkan upgrade mayor ke `vitest@5.1.2`.
  - **Keputusan sementara:** Dicatat sebagai tindak lanjut pasca-hardening / upgrade terpisah agar tidak memicu regresi kompatibilitas `vite@6` / `jsdom` / `@testing-library/react` sebelum rilis. Tidak memengaruhi kode runtime produksi (`dist/`).

### Header Keamanan HTTP
- `portfolio-web/vercel.json`: `Content-Security-Policy` (tanpa `'unsafe-inline'`/`'unsafe-eval'` pada `script-src`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, dan `X-Robots-Tag: noindex, nofollow` khusus `/admin` & `/admin/(.*)`.
- `portfolio-api/docker/nginx.conf`: `server_tokens off`, `fastcgi_hide_header X-Powered-By`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.

### Secret Scan
- `portfolio-api`: `API SECRET SCAN PASS` (0 `.env` ter-commit, 0 token/private key).
- `portfolio-web`: `WEB SECRET SCAN PASS` (0 `.env` ter-commit, 0 token/private key).

---

## Item Terbuka Sebelum Rilis (`TODO(owner)`)

1. Buat akun eksternal & push kedua repo (`P0-T07`) agar GitHub Actions (termasuk Lighthouse CI & audit CI) berjalan otomatis.
2. Deploy API (`P1-T10`) + frontend (`P4-T09`), lalu isi URL final di UptimeRobot (`backup-checklist.md`).
3. Jalankan validasi preview sosial **P8-T09** di LinkedIn Post Inspector dan debugger X pada URL proyek publik & `restricted`.
4. Pasang Playwright browsers (`npx playwright install`) dan `@axe-core/playwright` di CI atau lokal untuk menghasilkan laporan visual 360/768/1280/1440 px & hasil axe.
5. Lengkapi penanda `TODO(owner)` di `src/lib/i18n/locales/{en,id}.json` bagian `privacy` (tanggal rilis v1.0, penyedia hosting final, email kontak publik).
