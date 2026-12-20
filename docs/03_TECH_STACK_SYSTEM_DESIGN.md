# Tech Stack & System Design Document

**Personal Engineering Portfolio Platform — Versi 1.1 (Zero-Cost Decoupled Architecture + Addendum v1.1)**
Dokumen Perencanaan Teknis • Fase 3 • Tanggal: 20 Desember 2026 (diperbarui 21 Desember 2026) • Status: Approved
Acuan: FRD v1.0 & NFR v1.0

| Atribut | Nilai |
|---------|-------|
| Pola arsitektur | Decoupled SPA + REST API (2 repositori) |
| Target anggaran | Rp 0 (100% free tier) |
| Keputusan kunci | React + Vite (Vercel) + Laravel API (container) |

**Tujuan dokumen:** menerjemahkan FR-01–FR-17 dan NFR-01–NFR-12 menjadi rancangan teknologi dan arsitektur yang siap diimplementasikan dengan biaya operasional nol rupiah, sekaligus menjadi sarana belajar PHP/Laravel yang terstruktur.

---

## 1. Rincian tech stack (100% free tier)

| Layer | Teknologi terpilih | Alasan & peran |
|-------|--------------------|----------------|
| Frontend SPA | React + Vite (TypeScript), Tailwind CSS, React Router | Build cepat, code splitting bawaan untuk `/lab` dan `/admin`, toggle bahasa instan berbasis state + `localStorage`. |
| Hosting frontend | Vercel (Hobby Plan) | CDN global gratis, tanpa cold start untuk halaman publik (`/`, `/en/...`, `/id/...`), prerender saat build (D1), rewrite proxy ke Laravel (Opsi A). |
| Backend REST API | PHP + Laravel (API mode), Laravel Sanctum, Docker | Sarana belajar ekosistem PHP modern: Form Request validation, rate limiting bawaan, Eloquent ORM, autentikasi single-admin. |
| Hosting backend | Free container PaaS (Render / Koyeb) | Menjalankan Dockerfile (Nginx/FrankenPHP + PHP) terpisah dari Vercel. **Trade-off:** menerima risiko cold start saat idle. |
| Database | PostgreSQL free tier (Supabase / Neon) | Relasi SQL untuk katalog proyek dwibahasa, status visibilitas (`public` / `restricted` / `draft`), dan pelacakan inquiry. |
| Aset & media | Folder `public/` via CDN / Supabase Storage | Menyimpan CV PDF (`EN` / `ID`) dan gambar case study agar tidak membebani filesystem ephemeral container Laravel. |
| Interactive Lab | Client-side simulation (React state + SVG/Canvas) | Simulasi Backend (rate limiter) & ML (threshold explorer) berjalan 100% di browser tanpa membebani API. |
| Notifikasi inquiry | Bot Telegram (D3) | Notifikasi privat gratis (satu HTTP call) saat inquiry baru valid masuk; email & auto-reply ditunda pasca-v1.0. |
| Observabilitas | Vercel Web Analytics + Laravel structured logs | Pemantauan trafik ramah privasi tanpa cookie banner; pencatatan error log dan request ID di backend. |

---

## 2. Arsitektur sistem & batasan keamanan

Sistem dibagi menjadi **dua repositori terpisah** untuk menjaga *separation of concerns* dan memudahkan deployment independen.

| Komponen | Alur komunikasi | Strategi keamanan & stabilitas |
|----------|-----------------|--------------------------------|
| Klien → Vercel (frontend) | HTTPS GET untuk halaman statis, aset CV, dan bundle `/lab` | Header keamanan dasar (CSP ringan, `X-Content-Type-Options`), lazy loading modul berat. |
| Vercel → Laravel API | Proxy rewrite `/api/v1/:path*` dan `/sanctum/:path*` ke host Laravel (Opsi A, `04` §5.3) | Cookie menjadi first-party; **trusted proxy wajib di Laravel**; CORS ketat tetap dipasang sebagai lapisan cadangan; endpoint health check `GET /api/v1/health`. |
| Autentikasi admin | `/admin` → Laravel Sanctum (cookie session) | Password ter-hash (bcrypt/Argon2), cookie HTTP-only + Secure + SameSite, throttle maks. 5 percobaan gagal per 15 menit. |
| Form kontak publik | `POST /api/v1/inquiries` | Honeypot, validasi Form Request di server, sanitasi output, rate limit **5 pengiriman/jam per IP** (`ip_hash`). |

> Seluruh path API memakai prefix `/api/v1` sesuai `04_DB_SCHEMA_API_CONTRACT.md` dan `addendum-v1.1.md`. Domain awal memakai `*.vercel.app` lewat variabel `SITE_URL` (D4).

---

## 3. Strategi mitigasi cold start & trade-off

**Trade-off yang diterima:** pada hosting container gratis, proses PHP/Laravel masuk mode tidur (spin down) setelah ±15 menit tanpa trafik, sehingga request pertama bisa mengalami jeda beberapa detik.

- **Fallback katalog publik:** frontend menyimpan snapshot JSON cadangan untuk proyek utama agar `/` dan `/projects` tetap instan bagi rekruter meski API sedang bangun.
- **UX transparan di form & admin:** saat cold start pada `POST` inquiry atau login `/admin`, tampilkan indikator jelas (mis. "Menghubungkan ke server API...") agar tidak terkesan rusak.
- **Uptime monitoring (opsional):** layanan seperti UptimeRobot hanya sebagai alat pantau (`GET /api/v1/health`), **bukan** jaminan menghilangkan cold start.
- **Hygiene repo Vercel Hobby:** pastikan `git config user.email` lokal sama dengan email akun GitHub pemilik proyek Vercel untuk mencegah blokir kolaborator.

---

## 4. Peta jalan dokumen

| Urutan | Dokumen | Status |
|--------|---------|--------|
| 01 | Functional Requirements (FRD) | Selesai (v1.0) |
| 02 | Non-Functional Requirements (NFR) | Selesai (v1.0) |
| 03 | Tech Stack & System Design | Selesai (v1.0) |
| 04 | Database Schema & API Contract | Selesai (v1.0 + Addendum v1.1) |
| 05 | Rencana Implementasi & Backlog | Selesai (Draft kerja Fase 0–9) |
