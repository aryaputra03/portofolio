# Rencana Implementasi & Backlog

**Personal Engineering Portfolio Platform — Versi 1.0**
Dokumen 05 • Tanggal: 21 Desember 2026 • Status: Final Draft • Revisi: struktur folder ditambahkan
Acuan: dokumen 00–04 di folder ini.

Dokumen ini adalah rencana kerja berfase untuk **AI eksekutor** (dan pemilik). Setiap tugas punya ID, rujukan kebutuhan, dan ukuran. Setiap fase punya kriteria selesai yang harus terpenuhi sebelum lanjut.

## Aturan untuk AI eksekutor

1. Baca `00_README.md` sampai `04_DB_SCHEMA_API_CONTRACT.md` sebelum menulis kode. Jika dokumen bertentangan, ikuti aturan prioritas di README.
2. Jangan mengarang kebutuhan. Jika sesuatu tidak ada di dokumen, tulis `TODO(owner)` dan tanyakan ke pemilik, jangan berasumsi.
3. Jangan mengerjakan tugas yang bergantung pada keputusan D1–D4 (Fase 0) sebelum keputusan itu dicatat. Nilai default di Fase 0 berstatus **usulan**, bukan keputusan.
4. Kerjakan per tugas. Satu branch per tugas (`feat/P2-T06-inquiries`), pesan commit memuat ID tugas dan ID kebutuhan, mis. `P2-T06: validasi inquiry (FR-13, NFR-06)`.
5. Tulis test lebih dulu untuk aturan keamanan dan visibilitas (field `restricted`, rate limit, auth admin). Aturan ini tidak boleh hanya diverifikasi manual.
6. Jangan commit secret, `.env`, kredensial, atau IP/email asli pengunjung. Gunakan `.env.example`.
7. Anggaran Rp 0: jangan menambah layanan berbayar atau yang butuh kartu kredit tanpa persetujuan pemilik.
8. Setelah satu fase selesai: centang kriteria selesai, tulis ringkasan singkat (apa dibuat, apa ditunda, risiko), lalu minta tinjauan pemilik sebelum fase berikutnya.
9. Ikuti bagian **Struktur folder**. Buat berkas di lokasi yang tertera dan jangan membuat folder tingkat atas baru. Jika perlu menyimpang, catat alasannya di `docs/decisions.md` lebih dulu.

## Struktur folder

Proyek terdiri dari **dua repositori terpisah** (Tech Stack §2). Struktur di bawah adalah patokan penempatan berkas untuk AI eksekutor. Buat berkas di lokasi yang tertera. Jika harus menyimpang, catat alasannya di `docs/decisions.md` sebelum melanjutkan. Setiap fase di bawah memuat bagian **Struktur folder fase ini** yang menunjukkan berkas apa yang lahir di fase itu, beserta ID tugasnya.

### A. Repositori `portfolio-api` (Laravel)

```
portfolio-api/
├── .github/workflows/ci.yml          # P1-T11 (+ secret scan P8-T05)
├── api-contract/                     # P2-T10 koleksi Bruno/Postman atau openapi.yaml
├── app/
│   ├── Enums/                        # ProjectStatus, NoteStatus, InquiryStatus, Category
│   ├── Http/
│   │   ├── Controllers/Api/V1/
│   │   │   ├── HealthController.php          # P1-T09
│   │   │   ├── ProjectController.php         # P2-T02 (publik)
│   │   │   ├── NoteController.php            # P2-T03
│   │   │   ├── SettingController.php         # P2-T04
│   │   │   ├── InquiryController.php         # P2-T06
│   │   │   └── Admin/
│   │   │       ├── AuthController.php        # P3-T01
│   │   │       ├── ProjectController.php     # P3-T02, P3-T04
│   │   │       ├── NoteController.php        # P3-T05
│   │   │       ├── InquiryController.php     # P3-T06
│   │   │       ├── SettingController.php     # P3-T07
│   │   │       └── ExportController.php      # P3-T08
│   │   ├── Middleware/
│   │   │   ├── AssignRequestId.php           # P1-T04
│   │   │   ├── ForceJsonResponse.php         # P1-T04
│   │   │   └── PublicCacheHeaders.php        # P2-T05
│   │   ├── Requests/
│   │   │   ├── StoreInquiryRequest.php       # P2-T06
│   │   │   └── Admin/                        # Login, Store/UpdateProject, Store/UpdateNote,
│   │   │                                     # UpdateInquiry, UpdateSetting, Reorder
│   │   └── Resources/                        # aturan visibilitas `restricted` hidup di sini
│   │       ├── ProjectListResource.php       # P2-T01, P2-T02
│   │       ├── ProjectResource.php           # P2-T01
│   │       ├── NoteListResource.php, NoteResource.php        # P2-T03
│   │       ├── Admin/                        # P3: resource tanpa penyaringan `restricted`
│   │       └── ...
│   ├── Models/                       # P1-T06: User, Project, ProjectTranslation, Note,
│   │                                 #         NoteTranslation, Inquiry, SiteSetting
│   ├── Providers/AppServiceProvider.php  # RateLimiter::for('inquiries'), ('admin-login')
│   ├── Services/
│   │   ├── IpHasher.php                      # P2-T07 (HMAC-SHA256)
│   │   ├── TelegramNotifier.php              # P2-T08 (D3)
│   │   ├── SiteRebuildTrigger.php            # P3-T09 (D1)
│   │   └── ExportService.php                 # P3-T08
│   └── Support/ApiResponse.php       # P1-T04: pembentuk envelope data/meta/error
├── bootstrap/app.php                 # P1-T03/T04: trusted proxies, statefulApi, middleware,
│                                     #   exception -> envelope `error`
├── config/
│   ├── cors.php, sanctum.php, logging.php   # P1-T02/T03 (log JSON ke stderr)
│   └── portfolio.php                 # SITE_URL, kunci ip_hash, token Telegram, deploy hook
├── database/
│   ├── factories/                    # P1-T06
│   ├── migrations/                   # P1-T05: 7 berkas, urutan 04 §9
│   └── seeders/                      # P1-T07: AdminUser, SiteSetting, SampleProject
├── docker/                           # P1-T08: nginx.conf, php.ini, entrypoint.sh
├── docs/                             # salinan dokumen 00-05, decisions.md, addendum-v1.1.md
├── routes/
│   ├── api.php                       # grup /api/v1 (publik, lalu admin dengan auth:sanctum)
│   └── web.php                       # minimal; /sanctum/csrf-cookie disediakan Sanctum
├── tests/
│   ├── Feature/Public/               # P2-T09
│   ├── Feature/Admin/                # P3-T10
│   ├── Feature/Security/             # visibilitas, throttle, honeypot, 401/419
│   └── Unit/
├── Dockerfile, .dockerignore         # P1-T08
├── .env.example                      # P1-T02
└── pint.json, phpunit.xml (atau Pest.php)   # P1-T01
```

### B. Repositori `portfolio-web` (React + Vite)

```
portfolio-web/
├── .github/workflows/ci.yml          # lint, test, build, Lighthouse CI (P8-T02)
├── design/                           # P0-T08: html/ (ekspor), png/ (ekspor), DESIGN_TOKENS.md
├── docs/                             # salinan dokumen 00-05, decisions.md, addendum-v1.1.md
├── e2e/                              # Playwright (P5-T08, P7-T09)
├── public/
│   ├── cv/                           # P9-T02: cv-en-v1.pdf, cv-id-v1.pdf (berversi)
│   ├── images/                       # foto profil, cover proyek
│   └── favicon.svg
├── scripts/
│   ├── build-snapshot.ts             # P4-T06: ambil data publik -> snapshot (hanya field publik)
│   └── prerender.ts                  # P8-T01 (jika D1 = prerender; jika tidak, api/og.ts)
├── src/
│   ├── main.tsx, App.tsx, router.tsx # P4-T01, P4-T03
│   ├── pages/                        # komponen rute, tipis; merakit komponen dari features/
│   │   ├── HomePage.tsx              # P5-T01, P5-T02
│   │   ├── ProjectsPage.tsx          # P5-T03
│   │   ├── ProjectDetailPage.tsx     # P5-T04
│   │   ├── NotesPage.tsx, NoteDetailPage.tsx   # P5-T05
│   │   ├── ContactPage.tsx           # P5-T06
│   │   ├── PrivacyPage.tsx           # P8-T07
│   │   ├── LabPage.tsx               # P6 (lazy)
│   │   ├── NotFoundPage.tsx          # P4-T03
│   │   └── admin/                    # P7 (lazy): LoginPage, ProjectsAdminPage, ProjectEditorPage,
│   │                                 #   NotesAdminPage, NoteEditorPage, InquiriesPage, SettingsPage
│   ├── components/
│   │   ├── ui/                       # P4-T02: Button, Card, Chip, Tag, Field, SectionHeading
│   │   └── layout/                   # P4-T08: Header, Footer, LanguageToggle, SkipLink,
│   │                                 #   ApiStatusNotice (cold start, P4-T06)
│   ├── features/                     # logika + komponen per fitur
│   │   ├── home/                     # Hero, FeaturedProjects, Skills, Journey, LatestNotes
│   │   ├── projects/                 # ProjectCard, DomainFilter, CaseStudy, RestrictedNotice, hooks
│   │   ├── notes/                    # NoteCard, MarkdownView (sanitasi)
│   │   ├── contact/                  # ContactForm, schema validasi, hooks
│   │   ├── lab/                      # P6: rate-limiter/, threshold-explorer/, shared/ (RNG ber-seed)
│   │   └── admin/                    # P7: guard sesi, editor, tabel (hanya dimuat lewat lazy)
│   ├── lib/
│   │   ├── api/                      # P4-T05: client.ts, errors.ts, types.ts, endpoints/
│   │   ├── i18n/                     # P4-T04: locales/en.json, locales/id.json, useLocale.ts
│   │   ├── seo/                      # head/meta, hreflang (P8-T01)
│   │   └── utils/
│   ├── data/
│   │   ├── snapshot.seed.json        # P4-T06: cadangan placeholder (di-commit)
│   │   └── snapshot.generated.json   # hasil build-snapshot.ts (jangan diedit tangan)
│   ├── styles/index.css              # P4-T02: token desain, font
│   └── test/                         # setup Vitest
├── .env.example                      # VITE_*, SITE_URL
├── vercel.json                       # P4-T07: rewrite /api/v1/*, /sanctum/*, fallback SPA
└── tailwind.config.ts (atau @theme di CSS), vite.config.ts, tsconfig.json, eslint, prettier
```

### C. Aturan penempatan

| Area | Aturan |
|------|--------|
| API: controller | Tipis. Validasi di Form Request, bentuk respons di API Resource, logika non-HTTP di `Services/`. Tidak ada Policy (single-admin). |
| API: visibilitas NDA | Penyaringan field `restricted` hanya di API Resource publik. Resource admin sengaja terpisah di `Resources/Admin/`. |
| API: route | Semua di `routes/api.php` dalam grup `/api/v1`. Grup admin memakai `auth:sanctum`. Daftarkan `projects/reorder` sebelum `projects/{id}`. |
| Web: pages vs features | `pages/` hanya merakit; logika dan komponen fitur ada di `features/<fitur>/`. |
| Web: arah impor | `components/` dan `lib/` tidak boleh mengimpor dari `features/`. `features/` tidak saling mengimpor, kecuali lewat `lib/` atau `components/`. |
| Web: lazy loading | `features/lab/` dan `features/admin/` hanya boleh diimpor lewat `React.lazy` / dynamic import di `router.tsx` (NFR-02). Jangan diimpor statis dari kode publik. |
| Web: teks UI | Semua teks antarmuka di `lib/i18n/locales/`. Tidak ada string UI di komponen. |
| Web: tipe API | Satu sumber di `lib/api/types.ts`, diturunkan dari `api-contract/`. |
| Web: data snapshot | Hanya field publik. Berkas `snapshot.generated.json` tidak boleh memuat field `restricted`. |
| Penamaan | Komponen React `PascalCase.tsx`; hook `useXxx.ts`; berkas lain `kebab-case` atau `camelCase` secara konsisten per repo. PHP mengikuti PSR-12/Pint. Field API `snake_case`. |
| Berkas hasil generate | Jangan diedit tangan; ubah skrip pembuatnya. |
| Tes | Web: berdampingan dengan kode (`*.test.ts(x)`), e2e di `e2e/`. API: `tests/Feature` dan `tests/Unit`. |

### D. Hubungan antar repositori

| Penghubung | Di `portfolio-api` | Di `portfolio-web` |
|------------|--------------------|--------------------|
| Kontrak API | `api-contract/` (P2-T10) | `src/lib/api/types.ts` (P4-T05) |
| Proxy dan cookie | `SANCTUM_STATEFUL_DOMAINS`, trusted proxies (P1-T03) | `vercel.json` rewrite (P4-T07) |
| Rebuild konten (D1) | `Services/SiteRebuildTrigger.php` (P3-T09) | deploy hook Vercel, `scripts/prerender.ts` (P8-T01) |
| URL situs | `config/portfolio.php` dari `SITE_URL` | `SITE_URL` di `.env.example` dan `vercel.json` |

---

## Ringkasan fase

| Fase | Nama | Fokus | Perkiraan | Prasyarat |
|------|------|-------|-----------|-----------|
| 0 | Keputusan & Persiapan | Kunci keputusan terbuka, siapkan akun dan repo | 0,5–1 minggu | Dokumen 01–04 selesai (sudah). |
| 1 | Fondasi Backend (Laravel API) | Skeleton API, database, deploy ke container gratis | 1–1,5 minggu | Fase 0 (akun, repo, D4 untuk `SITE_URL`). |
| 2 | API Publik & Inquiry | Katalog, catatan, pengaturan, form kontak | 1 minggu | Fase 1. |
| 3 | Autentikasi Admin & CMS API | Login single-admin, CRUD, inbox, ekspor | 1–1,5 minggu | Fase 2 (model, resource, penanganan galat). |
| 4 | Fondasi Frontend (React + Vite) | Shell, i18n, klien API, design tokens, deploy | 1 minggu | Fase 1 (API hidup); desain di `design/`; D2 untuk routing. |
| 5 | Halaman Publik | Beranda, katalog, detail, catatan, kontak | 2 minggu | Fase 2 dan Fase 4. |
| 6 | Lab Interaktif (/lab) | Dua simulasi sisi klien dan fallback statis | 1 minggu | Fase 4. |
| 7 | Panel Admin (/admin) | Login, editor konten, inbox, pengaturan, ekspor | 1,5–2 minggu | Fase 3 dan Fase 4. |
| 8 | Hardening: SEO, Performa, A11y, Keamanan | Verifikasi semua NFR sebelum rilis | 1 minggu | Fase 5, 6, dan 7. |
| 9 | Konten & Peluncuran | Isi konten final, uji produksi, rilis v1.0 | 1–2 minggu (bergantung kesiapan konten) | Fase 8; konten dari P0-T09. |

Ukuran: **S** kurang dari 2 jam, **M** 2–6 jam, **L** lebih dari 6 jam. Perkiraan waktu mengandaikan satu orang bekerja paruh waktu (sekitar 10–15 jam per minggu) dan hanya indikatif. Total perkiraan: sekitar 11–14 minggu.

**Jalur paralel:** konten (P0-T09 dan P9-T01) berjalan sejak Fase 0. Fase 4 dapat dimulai setelah Fase 1 dan berjalan bersama Fase 2–3. Fase 6 dapat berjalan bersama Fase 5 atau 7.

---

## FASE 0 — Keputusan & Persiapan

- **Tujuan:** Menutup keputusan yang masih terbuka (Addendum v1.1), menyiapkan akun, repositori, dan memulai pengumpulan konten.
- **Perkiraan:** 0,5–1 minggu
- **Prasyarat:** Dokumen 01–04 selesai (sudah).

### Tugas

- [x] **P0-T01 — Putuskan D1: SEO / Open Graph di SPA** `[S]` • Ref: NFR-09
  Diputuskan: prerender halaman proyek dan catatan saat build, lalu Laravel memanggil deploy hook Vercel setiap konten publik berubah. Tercatat di `docs/decisions.md`.
- [x] **P0-T02 — Putuskan D2: URL per bahasa** `[S]` • Ref: FR-04, FR-05, NFR-09
  Diputuskan: prefix `/en/...` dan `/id/...`; `/` mengarahkan berdasarkan `localStorage`, lalu `Accept-Language`; pasang `hreflang` + `x-default`. Tercatat di `docs/decisions.md`.
- [x] **P0-T03 — Putuskan D3: notifikasi inquiry baru** `[S]` • Ref: FR-14
  Diputuskan: bot Telegram (gratis, satu HTTP call). Email dan auto-reply ditunda sampai ada domain terverifikasi. Tercatat di `docs/decisions.md`.
- [x] **P0-T04 — Putuskan D4: domain** `[S]` • Ref: NFR-09
  Diputuskan: mulai di `*.vercel.app`; semua URL absolut (canonical, OG, sitemap, cookie) dibaca dari satu variabel `SITE_URL`. Tercatat di `docs/decisions.md`.
- [x] **P0-T05 — Tulis Addendum v1.1** `[M]` • Ref: —
  Selesai di `docs/addendum-v1.1.md` dan diterapkan ke dokumen `00`–`04` (prefix `/api/v1` di dokumen 03, jumlah proyek, rute `/notes/{slug}`, rate limit 5/jam, NFR-03/NFR-07 CDN + pengecualian cold start, trusted proxy, validasi `notes`, keputusan D1–D4).
- [x] **P0-T06 — Tetapkan retensi data lead dan kebijakan privasi** `[S]` • Ref: NFR-06, NFR-11
  Diputuskan: arsipkan atau hapus inquiry lebih dari 12 bulan. Draf kebijakan & halaman privasi EN/ID ditulis di `docs/data-retention.md` (`TODO(owner)` untuk email kontak publik & nama penyedia final).
- [ ] **P0-T07 — Buat akun dan repositori** `[S]` • Ref: Tech Stack §3
  Sub-repo lokal `portfolio-api/` dan `portfolio-web/` sudah diinisialisasi (`git init`, branch `main`) dengan `user.email=aryaganendra16@gmail.com` dan commit Fase 0. `TODO(owner)`: buat akun/repo eksternal GitHub (`portfolio-web`, `portfolio-api`), Vercel Hobby, Render atau Koyeb, Neon atau Supabase, dan bot Telegram.
- [~] **P0-T08 — Siapkan struktur dokumen di repo** `[S]` • Ref: —
  Dokumen Markdown (`00`–`05`, `decisions.md`, `addendum-v1.1.md`, `data-retention.md`, `content-inventory.md`) disalin ke `docs/` di kedua repo; kerangka folder + `.gitkeep` dibuat; `design/html/` (bundel asli + 5 HTML statis) dan `design/DESIGN_TOKENS.md` disiapkan di `portfolio-web/`. **Belum:** ekspor PNG 5 halaman di `portfolio-web/design/png/` (`TODO(owner)`).
- [ ] **P0-T09 — Inventaris konten (berjalan paralel sepanjang proyek)** `[L]` • Ref: FR-02, FR-03, FR-08
  Template tersedia di `docs/content-inventory.md`. `TODO(owner)`: isi 4–8 proyek, bio EN/ID, pengalaman/pendidikan, foto profil, dan CV PDF EN/ID.

### Struktur folder fase ini

Fase ini hanya menyiapkan dokumen dan akun; belum ada kode aplikasi.

```
(kedua repo)
├── docs/
│   ├── 00_README.md ... 05_IMPLEMENTATION_ROADMAP.md   # P0-T08
│   ├── decisions.md                  # P0-T01 s.d. P0-T04 (D1-D4), cold start (P1-T10)
│   ├── addendum-v1.1.md              # P0-T05
│   ├── data-retention.md             # P0-T06 (isi halaman privasi EN/ID)
│   └── content-inventory.md          # P0-T09 (daftar proyek, bio, status public/restricted)
└── README.md                         # cara menjalankan lokal, diisi bertahap

portfolio-web/
└── design/
    ├── html/                         # ekspor HTML lima halaman
    └── png/                          # ekspor PNG lima halaman
```

### Kriteria selesai

- [x] Keputusan D1–D4 tercatat dan disetujui pemilik.
- [x] Addendum v1.1 tersedia dan dokumen Markdown diperbarui.
- [ ] Akun dan kedua repositori siap; `git config` sudah benar. *(Repo lokal sudah siap; akun eksternal, bot Telegram, dan verifikasi email GitHub/Vercel menunggu pemilik.)*
- [ ] Daftar proyek final dan draf bio tersedia. *(Template siap di `docs/content-inventory.md`; menunggu isi dari pemilik.)*

### Catatan

- Tugas yang bergantung pada keputusan: P3-T09 (D1), P4-T03 (D2), P2-T08 (D3), P8-T01 (D1, D2, D4).

---

## FASE 1 — Fondasi Backend (Laravel API)

- **Tujuan:** API Laravel kosong tetapi sehat berjalan di produksi dengan database termigrasi, penanganan galat standar, dan CI.
- **Perkiraan:** 1–1,5 minggu
- **Prasyarat:** Fase 0 (akun, repo, D4 untuk `SITE_URL`).

### Tugas

- [x] **P1-T01 — Scaffold Laravel (API mode)** `[S]` • Ref: Tech Stack §1
  Laravel 13.45.0, Sanctum 4.5.0, PHPUnit 12.5.47, Laravel Pint 1.32.3 (`pint.json`). Catatan: `symfony/*` 8.2 pada `composer.lock` mensyaratkan PHP ≥ 8.4.1 (Dockerfile & CI memakai PHP 8.4).
- [x] **P1-T02 — Konfigurasi lingkungan container** `[S]` • Ref: NFR-12
  `.env.example`, `config/logging.php` (`stderr` default `JsonFormatter`), `config/portfolio.php`: `SESSION_DRIVER=database`, `CACHE_STORE=database`, `LOG_CHANNEL=stderr`, `SESSION_SECURE_COOKIE=true`, `DB_SSLMODE=require`.
- [x] **P1-T03 — Trusted proxies dan konfigurasi origin** `[S]` • Ref: 04 §5.3
  `AppServiceProvider::configureTrustedProxies()` membaca `TRUSTED_PROXIES` (aman untuk `config:cache`), `statefulApi()`, `config/sanctum.php` otomatis menyertakan host dari `SITE_URL`, dan `config/cors.php` ketat tanpa wildcard `*`.
- [x] **P1-T04 — Middleware dan penanganan galat** `[M]` • Ref: NFR-12
  `AssignRequestId` (`X-Request-Id`, `Log::shareContext`, log terstruktur `api.request` tanpa PII), `ForceJsonResponse`, `ApiResponse` envelope, dan pemetaan exception di `bootstrap/app.php` (401/403/404/419/422/429/503/500 + `Retry-After`). Teruji di `HealthTest` dan `ErrorEnvelopeTest`.
- [x] **P1-T05 — Migrasi database** `[M]` • Ref: 04 §3
  Tujuh migrasi sesuai urutan 04 §9 (`users`/`sessions`/`cache`/`cache_locks`, `projects`, `project_translations`, `notes`, `note_translations`, `inquiries`, `site_settings`), `CHECK` constraint & regex slug PostgreSQL, indeks 04 §3.7 (termasuk partial index `WHERE deleted_at IS NULL` & `created_at DESC`), `created_at`/`updated_at` `timestamptz NOT NULL`, `deleted_at`, `jsonb`. Terverifikasi di SQLite & PostgreSQL 16.15 (`migrate:fresh --seed`, rollback, dan penolakan constraint).
- [x] **P1-T06 — Model Eloquent** `[M]` • Ref: 04 §3
  Enam Enum (`app/Enums/`) + tujuh Model (`User`, `Project`, `ProjectTranslation`, `Note`, `NoteTranslation`, `Inquiry`, `SiteSetting`) + tujuh Factory (`database/factories/`), relasi, casts JSONB/enum, scope visibilitas, soft delete.
- [x] **P1-T07 — Seeder** `[S]` • Ref: FR-15
  `AdminUserSeeder` (membaca `ADMIN_EMAIL`/`ADMIN_PASSWORD`, skip aman bila kosong), `SiteSettingSeeder` (`cv`, `profile` placeholder), `SampleProjectSeeder` (3 proyek `[PLACEHOLDER]`, 1 EN-only untuk uji FR-06, 1 `restricted` untuk uji FR-09; otomatis hanya dijalankan di luar `production`).
- [x] **P1-T08 — Dockerfile** `[M]` • Ref: Tech Stack §1
  Multi-stage `Dockerfile` (`php:8.4-cli-alpine` + `composer:2` → `php:8.4-fpm-alpine` + Nginx), `docker/nginx.conf`, `docker/php.ini`, `docker/entrypoint.sh`, `.dockerignore`, healthcheck `/api/v1/health`, log ke stdout/stderr. Catatan: `docker build` belum dijalankan di mesin ini karena CLI `docker` tidak terpasang.
- [x] **P1-T09 — Endpoint `GET /api/v1/health`** `[S]` • Ref: NFR-07
  `HealthController` invokable tanpa query database: `{ data: { status: "ok", time }, meta: { request_id } }`.
- [ ] **P1-T10 — Deploy ke container gratis** `[M]` • Ref: NFR-03, NFR-07
  `TODO(owner)`: hubungkan ke Render/Koyeb + Neon/Supabase setelah akun `P0-T07` dibuat, jalankan `migrate --seed --force`, uji `docker build`, lalu ukur & catat waktu cold start (container & database) di `docs/decisions.md`.
- [x] **P1-T11 — CI GitHub Actions** `[S]` • Ref: —
  `.github/workflows/ci.yml`: PHP 8.4, job Pint + PHPUnit (SQLite) dan job service container PostgreSQL 16 (`migrate:fresh --seed` + PHPUnit).

### Struktur folder fase ini

```
portfolio-api/
├── app/Models/ ...                   # P1-T06
├── app/Http/Middleware/AssignRequestId.php, ForceJsonResponse.php   # P1-T04
├── app/Http/Controllers/Api/V1/HealthController.php                 # P1-T09
├── app/Support/ApiResponse.php       # P1-T04
├── bootstrap/app.php                 # P1-T03, P1-T04
├── config/cors.php, sanctum.php, logging.php, portfolio.php         # P1-T02, P1-T03
├── database/migrations/              # P1-T05 (7 berkas)
├── database/factories/, seeders/     # P1-T06, P1-T07
├── docker/, Dockerfile, .dockerignore                               # P1-T08
├── routes/api.php                    # baru berisi GET /api/v1/health
├── tests/Feature/HealthTest.php, ErrorEnvelopeTest.php              # P1-T04, P1-T09
├── .github/workflows/ci.yml          # P1-T11
└── .env.example, pint.json           # P1-T01, P1-T02
```

### Kriteria selesai

- [x] `GET /api/v1/health` 200 di lokal (menunggu deploy produksi di `P1-T10`).
- [x] Migrasi dan seeder teruji di PostgreSQL 16 lokal (menunggu DB produksi di `P1-T10`).
- [x] Galat tak tertangani menghasilkan envelope `error` dengan `request_id`.
- [x] Pint, test SQLite, test PostgreSQL 16, dan file workflow CI siap (eksekusi CI di GitHub menunggu push repo `P0-T07`; waktu cold start dicatat setelah `P1-T10`).

### Catatan

- Jika Neon menidurkan compute saat idle, catat jeda tambahannya; jangan menjalankan `SELECT 1` pada setiap request publik.

---

## FASE 2 — API Publik & Inquiry

- **Tujuan:** Seluruh endpoint publik berfungsi sesuai kontrak, termasuk penyaringan NDA dan perlindungan form kontak.
- **Perkiraan:** 1 minggu
- **Prasyarat:** Fase 1.

### Tugas

- [x] **P2-T01 — API Resource proyek dengan aturan visibilitas** `[M]` • Ref: FR-09, 04 §4
  `ProjectListResource` (hanya `title` & `summary` per bahasa) dan `ProjectResource`: `draft` → 404; `public` → semua field (tanpa `restricted_summary`); `restricted` → hanya `title`, `summary`, `restricted_summary`, `domain`, `tech_stack`, dan metadata publik (field sensitif & tautan repo/demo disaring di server).
- [x] **P2-T02 — `GET /projects` dan `GET /projects/{slug}`** `[M]` • Ref: FR-07, FR-08
  `ProjectController`: filter `domain` (validasi enum → 422 bila tidak valid) dan `featured` (`1`/`true`); urut `is_featured` desc lalu `sort_order`; objek `translations` selalu JSON object.
- [x] **P2-T03 — `GET /notes` dan `GET /notes/{slug}`** `[S]` • Ref: FR-01
  `NoteController`, `NoteListResource` (tanpa `body`), `NoteResource` (dengan `body`); hanya `public`; urut `published_at` desc.
- [x] **P2-T04 — `GET /settings/public`** `[S]` • Ref: FR-02
  `SettingController`: allowlist ketat `cv` dan `profile`.
- [x] **P2-T05 — Header cache publik** `[S]` • Ref: NFR-03
  `PublicCacheHeaders`: `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` dan `ETag` (dihitung dari `data` agar `meta.request_id` tidak merusak `304 Not Modified`) pada GET publik.
- [x] **P2-T06 — `POST /inquiries`: validasi dan penyimpanan** `[M]` • Ref: FR-12–FR-14, NFR-06
  `StoreInquiryRequest` & `InquiryController`: sanitasi blok `<script>`/`<style>` & tag HTML, `budget_range` hanya untuk `freelance`, `project_slug` (`public`/`restricted`) → `project_id`, honeypot `website` (201 tanpa simpan/notif, melewati validasi agar bot tidak mendapat petunjuk), deduplikasi email+pesan 10 menit.
- [x] **P2-T07 — `ip_hash`, user agent, dan rate limit** `[M]` • Ref: NFR-06
  `IpHasher` (HMAC-SHA256 dengan `PORTFOLIO_IP_HASH_KEY`, fallback `APP_KEY`), `user_agent` dipotong 255 karakter, `RateLimiter::for('inquiries')` 5/jam per `ip_hash`, respons `429 RATE_LIMITED` dengan header `Retry-After`.
- [x] **P2-T08 — Notifikasi Telegram (bergantung D3)** `[M]` • Ref: FR-14
  `TelegramNotifier`: metadata ringkas (ID, kategori, nama, locale, slug proyek, tautan `/admin/inquiries`); kegagalan hanya dicatat log warning tanpa PII/token dan tidak menggagalkan `201 Created`.
- [x] **P2-T09 — Feature test** `[M]` • Ref: NFR-06
  `ProjectVisibilityTest`, `ProjectFilterTest`, `NoteTest`, `SettingsTest`, `InquiryTest`, `HoneypotTest`, `DedupeTest`, `RateLimitTest`, dan unit test `IpHasherTest` (33/33 lulus di SQLite & PostgreSQL 16.15).
- [x] **P2-T10 — Dokumentasi kontrak untuk frontend** `[S]` • Ref: —
  `api-contract/openapi.yaml` (OpenAPI 3.1 untuk seluruh endpoint publik `/api/v1` dan skema envelope error).

### Struktur folder fase ini

```
portfolio-api/
├── app/Http/Controllers/Api/V1/ProjectController.php, NoteController.php,
│                               SettingController.php, InquiryController.php   # P2-T02..T06
├── app/Http/Resources/ProjectListResource.php, ProjectResource.php,
│                       NoteListResource.php, NoteResource.php                  # P2-T01, P2-T03
├── app/Http/Requests/StoreInquiryRequest.php                                   # P2-T06
├── app/Http/Middleware/PublicCacheHeaders.php                                  # P2-T05
├── app/Services/IpHasher.php, TelegramNotifier.php                             # P2-T07, P2-T08
├── app/Providers/AppServiceProvider.php   # RateLimiter 'inquiries'          # P2-T07
├── tests/Feature/Public/             # ProjectVisibilityTest, ProjectFilterTest, InquiryTest,
│                                     # HoneypotTest, DedupeTest, RateLimitTest   # P2-T09
└── api-contract/                     # P2-T10
```

### Kriteria selesai

- [x] Semua endpoint publik di 04 §6.1 lulus test.
- [x] Test membuktikan field NDA tidak pernah terkirim.
- [x] Inquiry yang valid tersimpan dan memicu notifikasi (teruji dengan `Http::fake()`; uji bot Telegram asli dilakukan saat `P1-T10` / `P9-T06`).
- [x] Koleksi kontrak tersedia untuk frontend (`api-contract/openapi.yaml`).

---

## FASE 3 — Autentikasi Admin & CMS API

- **Tujuan:** Pemilik dapat mengelola semua konten dan lead lewat API yang terlindungi.
- **Perkiraan:** 1–1,5 minggu
- **Prasyarat:** Fase 2 (model, resource, penanganan galat).

### Tugas

- [x] **P3-T01 — Login admin dengan Sanctum SPA** `[M]` • Ref: FR-15, NFR-04, NFR-05
  `Admin\AuthController` + `LoginRequest`: `/sanctum/csrf-cookie`, `POST /admin/login` (throttle 5 percobaan gagal/15 menit per `ip_hash`+email dengan key ter-hash, `429 RATE_LIMITED` + `Retry-After`, pesan generik `401 Invalid credentials.`, cookie `HttpOnly` + `SameSite=Lax`), `POST /admin/logout` (`204`), `GET /admin/me`.
- [x] **P3-T02 — CRUD proyek admin** `[L]` • Ref: FR-16
  `Admin\ProjectController` & `Admin\ProjectResource` (tanpa penyaringan `restricted`): index (filter `status`, `domain`, `trashed=only`, paginasi), store (transaksi + `translations`), show, update (upsert per `locale`), destroy (soft), restore.
- [x] **P3-T03 — Validasi bersyarat proyek** `[M]` • Ref: FR-09, 04 §7.2
  `SaveProjectRequest` & pengecekan di `updateStatus`: `public` wajib `context`/`architecture`/`tradeoffs`/`results` (EN); `restricted` wajib `restricted_summary` (EN); slug kebab-case unik termasuk soft-delete; URL `https`; `published_at` terisi otomatis saat pertama kali keluar dari `draft`.
- [x] **P3-T04 — Ubah status dan urutan** `[S]` • Ref: FR-16
  `PATCH /projects/{id}/status`; `PUT /projects/reorder` dalam satu transaksi, didaftarkan sebelum `/{id}` (`->whereNumber('id')`).
- [x] **P3-T05 — CRUD catatan admin** `[M]` • Ref: FR-16
  `Admin\NoteController`, `SaveNoteRequest`, `UpdateNoteStatusRequest`, `Admin\NoteResource` sesuai aturan Addendum v1.1 §5 (`draft`/`public`, tanpa reorder).
- [x] **P3-T06 — Manajemen inquiry** `[M]` • Ref: FR-17
  `Admin\InquiryController` & `Admin\InquiryResource` (tanpa `ip_hash`, dengan ringkasan proyek terkait): filter `category`/`status`, pencarian `q` dengan wildcard `%`/`_` ter-escape (`ilike` di PostgreSQL), paginasi, `PATCH` status & `internal_notes`, soft delete.
- [x] **P3-T07 — Pengaturan situs** `[S]` • Ref: FR-02
  `Admin\SettingController` & `UpdateSettingRequest`: `GET /admin/settings`, `PUT /admin/settings/{key}` (allowlist `cv`, `profile` via `whereIn` → key asing `404`; validasi struktur URL `https`).
- [x] **P3-T08 — Ekspor data** `[S]` • Ref: NFR-07
  `Admin\ExportController` & `ExportService`: `GET /admin/export/{resource}` JSON (`projects`, `notes`, `inquiries`, `settings`, termasuk soft-delete) & CSV khusus `inquiries` dengan proteksi *formula injection* (`=`, `+`, `-`, `@`, `\t`, `\r`).
- [x] **P3-T09 — Pemicu rebuild situs (bergantung D1)** `[M]` • Ref: NFR-09
  `SiteRebuildTrigger`: dipanggil saat konten publik (`projects`/`notes`/`settings`) berubah, debounce 60 detik via `Cache::add`, kegagalan dicatat warning tanpa URL secret dan tidak menggagalkan mutasi admin.
- [x] **P3-T10 — Test keamanan admin** `[M]` • Ref: NFR-04, NFR-05
  `AdminSecurityTest` (401 di 24 rute admin, CSRF 419 aktif, generic 401, lockout 5 gagal/15 menit, lifecycle login/me/logout), `ProjectAdminTest`, `NoteAdminTest`, `InquiryAdminTest`, `SettingAndExportTest` (47/47 lulus di SQLite & PostgreSQL 16.15).

### Struktur folder fase ini

```
portfolio-api/
├── app/Http/Controllers/Api/V1/Admin/
│   ├── AuthController.php            # P3-T01
│   ├── ProjectController.php         # P3-T02, P3-T04
│   ├── NoteController.php            # P3-T05
│   ├── InquiryController.php         # P3-T06
│   ├── SettingController.php         # P3-T07
│   └── ExportController.php          # P3-T08
├── app/Http/Requests/Admin/          # P3-T01..T07 (termasuk validasi bersyarat P3-T03)
├── app/Http/Resources/Admin/         # tanpa penyaringan `restricted`
├── app/Services/SiteRebuildTrigger.php, ExportService.php   # P3-T09, P3-T08
├── routes/api.php                    # grup admin `auth:sanctum`; reorder sebelum {id}
└── tests/Feature/Admin/, Feature/Security/   # P3-T10
```

### Kriteria selesai

- [x] Seluruh endpoint 04 §6.2–6.3 lulus test (47/47 di SQLite & PostgreSQL 16.15).
- [x] Tidak ada rute mutasi yang dapat dipanggil tanpa sesi admin (`AdminSecurityTest` memeriksa seluruh 24 rute terproteksi + CSRF 419).
- [x] Ekspor JSON/CSV menghasilkan berkas valid (CSV khusus `inquiries`, terproteksi formula injection).

### Catatan

- Frontend (Fase 4) dapat dimulai paralel dengan Fase 2–3 menggunakan koleksi kontrak dan snapshot data.

---

## FASE 4 — Fondasi Frontend (React + Vite)

- **Tujuan:** Kerangka frontend yang sudah mengikuti desain, dwibahasa, terhubung ke API lewat proxy, dan ter-deploy.
- **Perkiraan:** 1 minggu
- **Prasyarat:** Fase 1 (API hidup); desain di `design/`; D2 untuk routing.

### Tugas

- [x] **P4-T01 — Scaffold Vite + React + TypeScript + Tailwind** `[S]` • Ref: Tech Stack §1
  React 19, Vite 6, TypeScript 5.8, Tailwind CSS v4 (`@tailwindcss/vite`), ESLint 9, Prettier 3, Vitest 3 + Testing Library, alias impor `@/`, workflow CI `.github/workflows/ci.yml`.
- [x] **P4-T02 — Terapkan design tokens dan komponen dasar** `[M]` • Ref: Desain
  `src/styles/index.css` (`@theme` dari `design/DESIGN_TOKENS.md`, gradien, skip-link, `:focus-visible`, `prefers-reduced-motion`); komponen `Button`/`ButtonLink` (`buttonStyles.ts`), `Card`, `Chip`, `Tag`, `Field`/`Input`/`Textarea`/`Select`, `SectionHeading`.
- [x] **P4-T03 — Routing dengan prefix bahasa (bergantung D2)** `[M]` • Ref: FR-01, FR-05, NFR-02
  `src/router.tsx`: `/` mengarahkan dari `localStorage` → `navigator.languages` → `en`; redirect path lama tanpa prefix (`/projects`, `/notes`, `/lab`, `/contact`, `/privacy`); halaman 404; lazy chunk terpisah (`React.lazy`) untuk `/en/lab` (`LabPage`) dan `/admin/*` (`AdminPlaceholderPage`).
- [x] **P4-T04 — Lapisan i18n** `[M]` • Ref: FR-04, FR-05, FR-13
  Kamus `locales/en.json` & `locales/id.json`, `LocaleProvider` + `useLocale` + `context.ts`, penyimpanan `portfolio_locale_v1` di `localStorage`, sinkronisasi `<html lang>`, toggle yang mempertahankan query string (`?domain=`) dan state form aktif (parameterized `/:locale` tanpa `key={locale}`).
- [x] **P4-T05 — Klien API** `[M]` • Ref: 04 §5
  `src/lib/api/types.ts` (diturunkan dari `api-contract/openapi.yaml` v1.2.0), `errors.ts` (`ApiError` + terjemahan dwibahasa `error.code`), `client.ts` (timeout 6s GET / 20s mutasi, retry backoff 2s/4s untuk GET publik, tanpa auto-retry pada `429` + parsing `Retry-After`, `credentials: 'include'`, `X-XSRF-TOKEN`, callback `onSlow` 2s), wrapper `endpoints/public.ts` & `endpoints/admin.ts`.
- [x] **P4-T06 — Snapshot data dan indikator cold start** `[M]` • Ref: NFR-03, 03 §3
  `scripts/build-snapshot.ts` (allowlist field publik saja, fallback ke `src/data/snapshot.seed.json`), `src/lib/api/snapshot.ts`, dan `ApiStatusNotice.tsx` (`role="status"`, `aria-live="polite"`, `"Menghubungkan ke server API..."` / snapshot notice).
- [x] **P4-T07 — Konfigurasi Vercel** `[S]` • Ref: 04 §5.3
  `vercel.json` (rewrite `/api/v1/:path*` dan `/sanctum/:path*` ke host Laravel + fallback SPA + security headers dasar), `.env.example` (`SITE_URL`, `VITE_SITE_URL`, `VITE_API_BASE_URL`, `VITE_API_PROXY_TARGET`, `SNAPSHOT_API_URL`), proxy dev di `vite.config.ts`.
- [x] **P4-T08 — Layout global** `[M]` • Ref: NFR-08, NFR-11
  `Header` (responsif mobile menu + Playfair Display logo), `Footer`, `LanguageToggle`, `SkipLink`, `PublicLayout`, dan `AnalyticsHost` (`@vercel/analytics/react` di-defer hanya saat produksi).
- [ ] **P4-T09 — Deploy pratinjau dan uji end-to-end** `[S]` • Ref: —
  `TODO(owner)`: ganti `YOUR_BACKEND_HOST_HERE` di `vercel.json` setelah `P1-T10` live, hubungkan repo `portfolio-web` ke Vercel Hobby, lalu verifikasi `GET /api/v1/health` lewat proxy dari pratinjau ter-deploy.

### Struktur folder fase ini

```
portfolio-web/
├── package.json, vite.config.ts, tsconfig.json, eslint, prettier     # P4-T01
├── tailwind.config.ts (atau @theme di CSS), src/styles/index.css      # P4-T02
├── src/
│   ├── main.tsx, App.tsx, router.tsx          # P4-T01, P4-T03
│   ├── components/ui/                         # P4-T02
│   ├── components/layout/                     # P4-T08 (+ ApiStatusNotice P4-T06)
│   ├── lib/i18n/{locales/en.json, id.json, useLocale.ts}    # P4-T04
│   ├── lib/api/{client.ts, errors.ts, types.ts, endpoints/} # P4-T05
│   ├── data/snapshot.seed.json                # P4-T06
│   ├── pages/NotFoundPage.tsx                 # P4-T03
│   └── test/setup.ts
├── scripts/build-snapshot.ts                  # P4-T06
├── vercel.json, .env.example                  # P4-T07
└── .github/workflows/ci.yml
```

### Kriteria selesai

- [x] Shell build lokal sesuai token desain (deploy pratinjau Vercel menunggu `P4-T09` / `P0-T07`).
- [x] Toggle bahasa tidak mereset filter atau isian form (teruji di `LocaleContext.test.tsx`).
- [ ] Panggilan API lewat proxy berhasil dari produksi/pratinjau. *(Proxy dev & `vercel.json` siap; menunggu deploy `P1-T10` & `P4-T09`.)*
- [x] Snapshot dan indikator cold start tersedia dan teruji (`ApiStatusNotice.test.tsx`, `client.test.ts`, `build-snapshot.ts`).

---

## FASE 5 — Halaman Publik

- **Tujuan:** Semua halaman yang dilihat rekruter dan klien selesai dan sesuai wireframe/desain.
- **Perkiraan:** 2 minggu
- **Prasyarat:** Fase 2 dan Fase 4.

### Tugas

- [x] **P5-T01 — Beranda: hero dan proyek unggulan** `[L]` • Ref: FR-02, FR-07
  `Hero.tsx` (chip ketersediaan, urutan CTA CV EN/ID → GitHub/LinkedIn → diskusi proyek, blob foto profil gradien) dan `FeaturedProjects.tsx` (3 kartu dari API/snapshot, kartu pertama full-gradient, varian `restricted` & fallback `EN`).
- [x] **P5-T02 — Beranda: keahlian, perjalanan, catatan, CTA akhir** `[M]` • Ref: FR-03
  `Skills.tsx` (3 domain), `Journey.tsx` (linimasa pengalaman & S1 Teknik Elektro — Sistem Kontrol dari i18n dengan kaitan ke software/data), `LatestNotes.tsx` (2 catatan terbaru + CTA akhir).
- [x] **P5-T03 — Katalog `/projects`** `[L]` • Ref: FR-06, FR-07, FR-09
  `ProjectsPage.tsx`, `DomainFilter.tsx` (tersinkron `?domain=`), `ProjectCard.tsx` (penanda `EN`, kartu putus-putus `restricted`), fallback snapshot + `ApiStatusNotice`.
- [x] **P5-T04 — Detail studi kasus** `[L]` • Ref: FR-08, FR-09
  `ProjectDetailPage.tsx`, `CaseStudy.tsx` (sidebar TOC, 4 bagian baku via `MarkdownView`, metrik 3 kolom, tautan repo/demo), `RestrictedNotice.tsx` (saling eksklusif, tombol *Request NDA walkthrough* → `/contact?category=nda&project=<slug>`).
- [x] **P5-T05 — Catatan teknis** `[M]` • Ref: FR-01
  `NotesPage.tsx`, `NoteDetailPage.tsx`, `NoteCard.tsx`, dan `MarkdownView.tsx` (zero-dep, tanpa `dangerouslySetInnerHTML`, URL allowlist & regex kurung seimbang — bebas XSS).
- [x] **P5-T06 — Form kontak** `[L]` • Ref: FR-12, FR-13
  `ContactPage.tsx`, `ContactForm.tsx`, `validation.ts`: 5 field, `budget_range` bersyarat (`freelance`), prefill `?category=&project=`, honeypot tersembunyi `website`, validasi klien ter-deskripsi (langsung diterjemahkan ulang saat ganti bahasa tanpa reset isian), state mengirim/slow 2s/201/422/429/503.
- [x] **P5-T07 — Responsif** `[M]` • Ref: NFR-10
  Grid collapse 1 kolom di mobile (`360 px`) hingga desktop lebar (`1440 px+`), `overflow-x: clip`, menu mobile `Header.tsx`. *(Verifikasi visual browser otomatis disiapkan di `e2e/public.spec.ts` saat Playwright/Chromium terpasang.)*
- [x] **P5-T08 — Test komponen dan e2e dasar** `[M]` • Ref: —
  Vitest: `MarkdownView.test.tsx`, `ProjectsCatalog.test.tsx`, `CaseStudy.test.tsx`, `ContactForm.test.tsx`, `HomeView.test.tsx` (22/22 lulus bersama suite Fase 4). Spec Playwright: `playwright.config.ts` & `e2e/public.spec.ts` *(eksekusi browser menunggu instalasi `@playwright/test` + Chromium / CI).*

### Struktur folder fase ini

```
portfolio-web/src/
├── pages/HomePage.tsx, ProjectsPage.tsx, ProjectDetailPage.tsx,
│         NotesPage.tsx, NoteDetailPage.tsx, ContactPage.tsx
├── features/home/        # Hero, FeaturedProjects, Skills, Journey, LatestNotes   # P5-T01, P5-T02
├── features/projects/    # ProjectCard, DomainFilter, CaseStudy, RestrictedNotice # P5-T03, P5-T04
├── features/notes/       # NoteCard, MarkdownView (sanitasi)                      # P5-T05
├── features/contact/     # ContactForm, validasi, state kirim                     # P5-T06
└── lib/i18n/locales/     # teks beranda, linimasa, validasi form (EN dan ID)

portfolio-web/e2e/        # filter, toggle bahasa, form, varian restricted        # P5-T08
```

### Kriteria selesai

- [x] FR-01 s.d. FR-09 dan FR-12 s.d. FR-14 selesai & teruji via Vitest (pratinjau Vercel menunggu `P4-T09` / `P0-T07`).
- [x] Tidak ada field `restricted` yang muncul di snapshot bawaan atau komponen daftar publik.
- [x] Tata letak responsif 360 px–1920 px diterapkan (`e2e/public.spec.ts` siap dijalankan saat Chromium/Playwright terpasang).

### Catatan

- Gunakan konten placeholder dari desain bila konten final belum siap; konten final masuk di Fase 9.

---

## FASE 6 — Lab Interaktif (/lab)

- **Tujuan:** Dua simulasi yang berjalan sepenuhnya di browser, dapat diakses, dan tidak membebani beranda.
- **Perkiraan:** 1 minggu
- **Prasyarat:** Fase 4.

### Tugas

- [x] **P6-T01 — Setujui spesifikasi simulasi (usulan, perlu persetujuan pemilik)** `[S]` • Ref: FR-10
  Spesifikasi final dicatat di `docs/lab-spec.md` (token bucket ber-seed 20 detik & dataset sintetis biner 200 sampel ber-seed).
- [x] **P6-T02 — Logika murni dan unit test** `[M]` • Ref: FR-10
  `src/features/lab/shared/rng.ts` (Mulberry32, Box-Muller, Poisson Knuth), `rate-limiter/logic.ts` (+ `logic.test.ts`), `threshold-explorer/logic.ts` (+ `logic.test.ts`). Deterministik tanpa efek samping.
- [x] **P6-T03 — Antarmuka dan visual** `[L]` • Ref: FR-10, NFR-02
  `RateLimiterSim.tsx` (grafik batang SVG diterima/ditolak + Reset), `ThresholdExplorer.tsx` (histogram distribusi SVG + garis threshold + matriks 2×2 TP/FP/FN/TN), `LabPage.tsx` dimuat via `React.lazy` (chunk `LabPage-*.js` 14,22 kB, gzip 3,68 kB; diverifikasi tidak masuk bundle awal).
- [x] **P6-T04 — Mode hemat gerak dan fallback statis** `[M]` • Ref: FR-11, NFR-08
  `usePrefersReducedMotion.ts`, `rate-limiter/StaticSummary.tsx`, dan `threshold-explorer/StaticSummary.tsx` (skenario, rumus, tabel hasil contoh); otomatis aktif saat `prefers-reduced-motion: reduce` dan dapat di-toggle manual.
- [x] **P6-T05 — Aksesibilitas kontrol** `[S]` • Ref: NFR-08
  `RangeControl.tsx` (`<label htmlFor>`, `<output>`, `aria-valuetext`, keyboard penuh), `aria-live="polite"` pada chip hasil & confusion matrix, `role="img"` + `<title>` pada SVG. Teruji di `LabPage.test.tsx`.

### Struktur folder fase ini

```
portfolio-web/src/
├── pages/LabPage.tsx                          # lazy                              # P6-T03
└── features/lab/
    ├── shared/                                # RNG ber-seed, komponen slider/kontrol
    ├── rate-limiter/
    │   ├── logic.ts, logic.test.ts            # P6-T02 (fungsi murni)
    │   ├── RateLimiterSim.tsx                 # P6-T03
    │   └── StaticSummary.tsx                  # P6-T04
    └── threshold-explorer/
        ├── logic.ts, logic.test.ts            # P6-T02
        ├── ThresholdExplorer.tsx              # P6-T03
        └── StaticSummary.tsx                  # P6-T04
```
Spesifikasi simulasi dicatat di `docs/lab-spec.md` setelah P6-T01 disetujui.

### Kriteria selesai

- [x] Kode lab tidak ada di bundle awal beranda (diverifikasi dengan pemeriksaan chunk `dist/assets/index-*.js` vs `LabPage-*.js`).
- [x] Kedua simulasi dapat dipakai dengan keyboard (`<input type="range">` berlabel eksplisit & `<button>` native).
- [x] Fallback statis tampil saat gerak dikurangi (teruji di `LabPage.test.tsx`).

### Catatan

- Fase ini dapat dikerjakan paralel dengan Fase 5 atau 7.

---

## FASE 7 — Panel Admin (/admin)

- **Tujuan:** Pemilik dapat mengelola seluruh konten dan lead tanpa menyentuh database.
- **Perkiraan:** 1,5–2 minggu
- **Prasyarat:** Fase 3 dan Fase 4.

### Tugas

- [x] **P7-T01 — Login dan guard sesi** `[M]` • Ref: FR-15
  `AdminSessionContext.tsx` + `sessionContext.ts`, `RequireSession.tsx`, `LoginPage.tsx`: alur `fetchCsrfCookie()` → `loginAdmin()`, auto-refresh CSRF sekali pada `419`, pengecekan `/admin/me`, penanganan `401`/`429` (`Retry-After`), indikator cold start `2s`.
- [x] **P7-T02 — Shell admin lazy-loaded** `[S]` • Ref: NFR-02
  `AdminApp.tsx` (satu entry `React.lazy` di `router.tsx`), `AdminShell.tsx`, `AdminLocaleProvider.tsx`. Seluruh kode admin terisolasi di chunk `AdminApp-*.js` (46,43 kB, gzip 10,11 kB; diverifikasi tidak masuk bundle awal).
- [x] **P7-T03 — Editor proyek dwibahasa** `[L]` • Ref: FR-16
  `ProjectEditorPage.tsx` & `ProjectEditorForm.tsx`: tab EN/ID, peringatan perubahan slug proyek publik, validasi bersyarat `public`/`restricted` mencerminkan server, metrik dinamis tambah/hapus, tautan `https`, `is_featured`.
- [x] **P7-T04 — Daftar proyek** `[M]` • Ref: FR-16
  `ProjectsAdminPage.tsx`: filter `status`/`domain`/`trashed`, tombol naik/turun + checkbox featured + `Save order` (`PUT /projects/reorder`), ubah status cepat, soft delete dengan konfirmasi inline, dan restore.
- [x] **P7-T05 — Editor catatan** `[M]` • Ref: FR-16
  `NotesAdminPage.tsx`, `NoteEditorPage.tsx`, `NoteEditorForm.tsx`: tab EN/ID, toggle Write/Preview memakai `MarkdownView` tersanitasi (dipindah ke `src/components/ui/MarkdownView.tsx` agar batas impor antar fitur tetap bersih).
- [x] **P7-T06 — Inbox inquiry** `[M]` • Ref: FR-17
  `InquiriesPage.tsx`: filter kategori/status, pencarian `q`, panel detail, ringkasan proyek terkait, ubah status & catatan internal, soft delete.
- [x] **P7-T07 — Pengaturan** `[S]` • Ref: FR-02
  `SettingsPage.tsx`: form URL CV EN/ID berversi & form profil (`availability`, GitHub, LinkedIn, email kontak).
- [x] **P7-T08 — Ekspor dan rebuild** `[S]` • Ref: NFR-07
  Unduhan backup terautentikasi (`downloadAdminExport` Blob URL) untuk Projects/Notes/Inquiries/Settings (JSON) dan Inquiries (CSV). Catatan D1: rebuild prerender Vercel berjalan otomatis dari backend (debounce 60s) tanpa endpoint manual tambahan.
- [x] **P7-T09 — Uji e2e alur admin** `[M]` • Ref: FR-15, FR-16
  Vitest: `AdminAuth.test.tsx`, `ProjectEditor.test.tsx`, `InquiriesInbox.test.tsx` (33/33 lulus bersama suite sebelumnya). Spec Playwright: `e2e/admin.spec.ts` (login → buat proyek → publish → tampil di `/en/projects`; eksekusi browser menunggu instalasi `@playwright/test` + Chromium / CI).

### Struktur folder fase ini

```
portfolio-web/src/
├── pages/admin/                  # lazy: LoginPage, ProjectsAdminPage, ProjectEditorPage,
│                                 #   NotesAdminPage, NoteEditorPage, InquiriesPage, SettingsPage
├── features/admin/
│   ├── AdminShell.tsx, RequireSession.tsx     # P7-T01, P7-T02
│   ├── projects/                              # editor dwibahasa, daftar, reorder   # P7-T03, P7-T04
│   ├── notes/                                 # editor + pratinjau Markdown          # P7-T05
│   ├── inquiries/                             # inbox, detail, catatan internal      # P7-T06
│   └── settings/                              # CV dan profil, ekspor, rebuild       # P7-T07, P7-T08
└── e2e/admin.spec.ts                          # P7-T09
```

### Kriteria selesai

- [x] Pemilik dapat membuat, menerbitkan, mengurutkan, dan menyembunyikan proyek dari UI (terverifikasi via Vitest; e2e browser di `e2e/admin.spec.ts`).
- [x] Inquiry dapat ditinjau dan diubah statusnya (`InquiriesInbox.test.tsx`).
- [x] Panel tidak dapat diakses tanpa login (`RequireSession` + `AdminAuth.test.tsx`, diperkuat auth server `401` di Fase 3).

### Catatan

- Antarmuka admin tidak ada di wireframe. Gunakan komponen dan token yang sama, tampilan fungsional lebih penting daripada dekoratif.

---

## FASE 8 — Hardening: SEO, Performa, A11y, Keamanan

- **Tujuan:** Membuktikan bahwa target NFR terpenuhi dan menutup celah keamanan sebelum konten final dimasukkan.
- **Perkiraan:** 1 minggu
- **Prasyarat:** Fase 5, 6, dan 7.

### Tugas

- [x] **P8-T01 — SEO dan Open Graph sesuai D1** `[L]` • Ref: NFR-09
  `src/lib/seo/{meta.ts,useSeoMeta.ts}` terpasang di seluruh halaman publik (`noindex, nofollow` di `/admin/*` & `404`), `scripts/prerender.ts` + `prerender-core.ts` menghasilkan 18 HTML routes, `sitemap.xml`, dan `robots.txt` dari `SITE_URL` (`hreflang` `en`/`id`/`x-default`). Teruji di `meta.test.ts`, `prerender.test.ts`, dan inspeksi `dist/`.
- [~] **P8-T02 — Core Web Vitals** `[M]` • Ref: NFR-01, NFR-02
  `lighthouserc.json`, job Lighthouse CI di `.github/workflows/ci.yml`, `scripts/check-bundle.ts` (lulus isolasi `LabPage` & `AdminApp`), `aspect-video`/`decoding="async"`/`loading="lazy"` pada gambar cover. **Belum:** eksekusi angka Lighthouse live menunggu Chrome / GitHub Actions runner (`P0-T07`).
- [~] **P8-T03 — Aksesibilitas** `[M]` • Ref: NFR-08
  `e2e/a11y.spec.ts` (skip-link, keyboard, ARIA toggle bahasa, `prefers-reduced-motion`, integrasi `@axe-core/playwright`), audit rasio kontras `DESIGN_TOKENS.md` ≥ 4,5:1. **Belum:** eksekusi browser axe menunggu instalasi `@axe-core/playwright` + Chromium / CI.
- [x] **P8-T04 — Keamanan** `[M]` • Ref: NFR-04–NFR-06
  `vercel.json` CSP ketat (tanpa `unsafe-inline`/`unsafe-eval` pada `script-src`), HSTS, `Permissions-Policy`, `COOP`, `X-Robots-Tag: noindex, nofollow` di `/admin`; `nginx.conf` `Permissions-Policy`; `config/session.php` `secure` default `true` di produksi; uji brute force/CSRF/honeypot/XSS/SQLi/NDA (47/47 PHPUnit) serta `check-bundle.ts` & `prerender.test.ts` memastikan snapshot/prerender bebas field `restricted`.
- [x] **P8-T05 — Audit dependensi dan secret** `[S]` • Ref: NFR-12
  34 advisory Composer (8 high, 21 medium, 5 low) ditutup via patch upgrade (Laravel `13.48.0`, Symfony `8.2.2`, Guzzle `8.8.1`) → **0 advisories**; `npm audit --omit=dev --audit-level=high` → **0 vulnerabilities** (3 advisory dev-only `vitest` 3.x dicatat jujur di `docs/nfr-evidence.md`); secret scan lulus di kedua repo dan ditambahkan ke CI.
- [~] **P8-T06 — Backup dan pemantauan** `[S]` • Ref: NFR-07, NFR-12
  `portfolio-api/docs/backup-checklist.md` (ekspor mingguan, snapshot DB, restore drill, audit log tanpa PII). **Belum:** konfigurasi UptimeRobot `/api/v1/health` & cek snapshot penyedia DB produksi menunggu `P1-T10`.
- [x] **P8-T07 — Privasi dan retensi** `[S]` • Ref: NFR-06
  `src/pages/PrivacyPage.tsx` dwibahasa EN/ID dari `docs/data-retention.md` (`PrivacyPage.test.tsx`); `grep` mengonfirmasi tabel `inquiries` tidak menyimpan IP mentah (`ip_address` hanya di tabel `sessions` Laravel untuk sesi login admin).
- [~] **P8-T08 — Uji lintas browser dan viewport** `[M]` • Ref: NFR-10
  Matriks `chromium`/`firefox`/`webkit` di `playwright.config.ts` dan test overflow 360/768/1280/1440 px di `e2e/a11y.spec.ts`. **Belum:** eksekusi browser nyata menunggu Playwright browsers & pratinjau deploy.
- [ ] **P8-T09 — Validasi preview sosial** `[S]` • Ref: NFR-09
  `TODO(owner)`: jalankan LinkedIn Post Inspector & debugger X pada URL proyek publik & `restricted` setelah deploy publik (`P1-T10`, `P4-T09`). Tag OG/Twitter lokal sudah terverifikasi di `dist/`.

### Struktur folder fase ini

```
portfolio-web/
├── scripts/prerender.ts (atau api/og.ts bila D1 = Vercel Function)   # P8-T01
├── public/robots.txt, sitemap.xml (dibuat saat build dari SITE_URL)   # P8-T01
├── src/lib/seo/                  # meta, canonical, hreflang + x-default # P8-T01
├── src/pages/PrivacyPage.tsx     # P8-T07
├── lighthouserc.json             # P8-T02
├── e2e/a11y.spec.ts              # P8-T03 (axe)
└── vercel.json                   # header keamanan, CSP                 # P8-T04

portfolio-api/
├── .github/workflows/ci.yml      # tambah composer audit + secret scan  # P8-T05
└── docs/backup-checklist.md      # P8-T06 (ekspor mingguan, snapshot DB)
```
Catat bukti NFR-01 s.d. NFR-12 di `docs/nfr-evidence.md` (kedua repo atau satu repo, tentukan di `decisions.md`).

### Kriteria selesai

- [~] Tabel NFR-01–NFR-12 terisi dengan bukti (lokal terverifikasi di `docs/nfr-evidence.md`; item browser/Lighthouse/UptimeRobot/social preview menunggu Chrome/CI & deploy `P1-T10`/`P4-T09`).
- [x] Tidak ada temuan keamanan tingkat tinggi yang terbuka di kode & dependensi produksi (`composer audit` 0 advisories, `npm audit --omit=dev` 0 vulnerabilities; 3 advisory dev-only `vitest` 3.x dicatat jujur di `docs/nfr-evidence.md`).
- [ ] Preview LinkedIn menampilkan judul dan gambar yang benar. *(Tag OG/Twitter lokal terverifikasi; inspeksi live `P8-T09` menunggu deploy publik.)*

### Catatan

- Target p95 ≤ 300 ms dan uptime 99,5% berlaku untuk halaman statis di CDN. Request API pertama setelah cold start dikecualikan (lihat Addendum v1.1).

---

## FASE 9 — Konten & Peluncuran

- **Tujuan:** Situs berisi konten final dan diluncurkan dengan aman.
- **Perkiraan:** 1–2 minggu (bergantung kesiapan konten)
- **Prasyarat:** Fase 8; konten dari P0-T09.

### Tugas

- [ ] **P9-T01 — Masukkan konten final** `[L]` • Ref: FR-02, FR-03, FR-08
  4–8 proyek EN/ID dengan metrik terukur, cover, tautan; bio; linimasa; 1–3 catatan awal. Hasil terukur wajib angka nyata, bukan klaim umum.
- [ ] **P9-T02 — Unggah CV EN dan ID** `[S]` • Ref: FR-02
  Nama berkas berversi (`cv-en-v1.pdf`); perbarui `site_settings`.
- [ ] **P9-T03 — Rapikan GitHub dan LinkedIn** `[M]` • Ref: —
  Pin repo terbaik, README jelas, headline LinkedIn selaras dengan positioning.
- [ ] **P9-T04 — Konfigurasi produksi** `[S]` • Ref: NFR-04
  Variabel lingkungan produksi, ganti password admin, `APP_DEBUG=false`, rotasi secret yang pernah dipakai saat pengembangan.
- [ ] **P9-T05 — Domain dan redirect (jika D4 berubah)** `[S]` • Ref: NFR-09
  Ganti `SITE_URL`, atur redirect dari alamat lama, bangun ulang sitemap dan canonical.
- [ ] **P9-T06 — Smoke test produksi** `[M]` • Ref: —
  Semua halaman, form → notifikasi diterima, login admin, publish proyek, ekspor.
- [ ] **P9-T07 — Soft launch** `[M]` • Ref: —
  Kirim ke 2–3 orang tepercaya, kumpulkan umpan balik, perbaiki yang menghambat.
- [ ] **P9-T08 — Rilis v1.0** `[S]` • Ref: —
  Tag `v1.0.0` di kedua repo, tautkan di CV/LinkedIn/GitHub, pantau analitik dan inbox selama 2 minggu.

### Struktur folder fase ini

```
portfolio-web/
├── public/cv/cv-en-v1.pdf, cv-id-v1.pdf       # P9-T02
├── public/images/                             # foto profil, cover proyek final
└── src/lib/i18n/locales/                      # bio, linimasa final                  # P9-T01

(konten proyek dan catatan masuk lewat /admin ke database, bukan berkas)
(kedua repo)  tag v1.0.0                       # P9-T08
```

### Kriteria selesai

- [ ] Konten final tayang di produksi.
- [ ] Smoke test lulus dan notifikasi inquiry diterima.
- [ ] Tag `v1.0.0` dibuat; tautan situs dipasang di profil.

---

## Risiko dan mitigasi

| Risiko | Mitigasi |
|--------|----------|
| Cold start API membuat form dan login terasa rusak | Snapshot data, indikator status jujur, retry terbatas (04 §5.4). Cold start diterima sebagai trade-off. |
| Cookie login gagal lintas domain (Safari/ITP) | Proxy lewat Vercel (04 §5.3, Opsi A); uji login admin di Safari pada Fase 4 dan 7. |
| Preview LinkedIn/WhatsApp kosong karena SPA | Keputusan D1 di Fase 0; verifikasi di P8-T09. |
| Kuota free tier habis atau database tidur | Pantau penggunaan; `/health` sebagai pemantau; siapkan opsi migrasi ke penyedia lain. |
| Konten terlambat sehingga peluncuran tertunda | P0-T09 berjalan paralel sejak awal; gunakan placeholder sampai konten siap. |
| Cakupan melebar | Tahan semua ide baru di Backlog pasca v1.0. |

## Backlog pasca v1.0 (jangan dikerjakan sebelum rilis)

- Autentikasi dua faktor untuk admin (NFR-04).
- Unggah berkas CV dan gambar langsung dari `/admin` (v1.0 hanya menyimpan URL).
- Widget testimoni (ditunda di FRD).
- RSS feed dan sinkronisasi eksternal; metrik GitHub real-time (di luar ruang lingkup v1.0).
- Email notifikasi dan auto-reply ke pengirim (butuh domain terverifikasi).
- Generator CV dinamis dari database.
- Pencarian dan tag pada daftar catatan.
- Bahasa tambahan di luar EN/ID.

## Lampiran: referensi desain

Sumber utama visual adalah berkas di `design/` (di `portfolio-web`) (ekspor HTML dan PNG dari canvas wireframe). Nilai berikut diekstrak agar tidak perlu ditebak dari gambar. Tata letak mengikuti desain, bukan hanya warna.

| Elemen | Nilai |
|--------|-------|
| Latar halaman | `#100E17` |
| Permukaan kartu | `#1A1827` dengan border `#2A2740`, radius 10 px |
| Teks utama / redup | `#EDEBF5` / `#A7A3B8` |
| Tautan dan aksen teks | `#9C8CFF` |
| Gradien utama (tombol, ikon judul) | `#CF3358` ke `#5B3DF0` |
| Gradien teks sorotan | `#F0587A` ke `#8F7BFF` |
| Tombol sekunder | outline `#7C63FF`, teks `#EDEBF5`, radius 6 px |
| Font | Spline Sans 400–700 (isi dan judul); Playfair Display 600 hanya untuk logo (kata pertama `#F0587A`) |
| Ciri khas | kotak gradien kecil di depan judul bagian; foto profil berbentuk blob bergradien; kartu proyek pertama bergradien |

Teks redup `#A7A3B8` dan aksen `#9C8CFF` hanya untuk latar gelap; teks putih di atas gradien harus tetap memenuhi kontras 4,5:1. Halaman `/admin` belum ada di desain.
