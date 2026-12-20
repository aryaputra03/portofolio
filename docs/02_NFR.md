# Non-Functional Requirements Document (NFR)

**Personal Engineering Portfolio Platform — Versi 1.1 (Approved Baseline + Addendum v1.1)**
Dokumen Perencanaan Teknis • Fase 2 • Tanggal: 20 Desember 2026 (diperbarui 21 Desember 2026) • Status: Approved
Acuan: FRD v1.0 (FR-01 s.d. FR-17)

| Atribut | Nilai |
|---------|-------|
| Skala target | 50–100 concurrent users (managed cloud / free tier) |
| Standar kepatuhan | WCAG 2.1 Level AA • Core Web Vitals |
| Profil keamanan | Single-admin auth + anti-spam form publik |

**Tujuan dokumen:** mendefinisikan standar kualitas, batasan operasional, dan metrik terukur sebagai dasar Tech Stack, System Design, Database Schema, dan API Contract **tanpa over-engineering**.

---

## 1. Ringkasan target kualitas utama

| Kategori | Metrik / standar kunci | Strategi pemenuhan |
|----------|------------------------|--------------------|
| Performa web | LCP ≤ 2.5 s • INP ≤ 200 ms • CLS ≤ 0.1 • Lighthouse ≥ 90 | Code splitting & lazy loading untuk `/lab` dan `/admin` agar beranda ringan. |
| Keamanan | Argon2/bcrypt • HTTP-only cookie • rate limit | Proteksi single-admin, pembatasan login & form kontak, sanitasi input di server. |
| Keandalan | Uptime ≥ 99.5% • backup 1×/minggu | Hosting managed cloud biaya minimal; ekspor berkala data proyek/leads (JSON/CSV). |
| Aksesibilitas & SEO | WCAG 2.1 AA • dynamic OG • sitemap | Navigasi keyboard penuh, dukungan `prefers-reduced-motion`, tag metadata `hreflang`. |

---

## 2. Kebutuhan non-fungsional

| ID | Kategori | Spesifikasi & metrik penerimaan |
|----|----------|---------------------------------|
| NFR-01 | Performa — Core Web Vitals | Halaman publik memenuhi LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, dan skor Lighthouse Performance ≥ 90 di mobile **dan** desktop. |
| NFR-02 | Performa — code splitting | Modul berat (simulasi `/lab`, panel CMS `/admin`) wajib dimuat terpisah (lazy loading / dynamic import) agar tidak membebani initial bundle beranda. |
| NFR-03 | Skalabilitas API & kapasitas | Melayani 50–100 concurrent users dengan waktu respons p95 ≤ 300 ms untuk **halaman statis/snapshot di CDN Vercel** (dan respons API hangat/ter-cache). Request API pertama setelah cold start container/database dikecualikan (lihat Addendum v1.1). |
| NFR-04 | Keamanan — autentikasi admin | `/admin` memakai email + password ter-hash (Argon2/bcrypt) dengan sesi berbasis cookie HTTP-only, Secure, SameSite (atau JWT short-lived + refresh token). Mendukung penambahan 2FA di iterasi lanjutan. |
| NFR-05 | Keamanan — brute-force guard | Endpoint login admin membatasi percobaan gagal (maks. 5 per 15 menit per IP/akun) dan mengembalikan pesan galat **generik** untuk mencegah enumerasi akun. |
| NFR-06 | Keamanan — anti-spam & sanitasi | Form `/contact` wajib punya honeypot, rate limit per IP (**maks. 5 pengiriman/jam**, dikunci sesuai `04` §6.1), serta sanitasi & validasi ketat di server untuk mencegah XSS dan SQL Injection. Retensi data lead maks. 12 bulan (lihat `data-retention.md`). |
| NFR-07 | Keandalan — uptime & backup | Ketersediaan ≥ 99.5% untuk **halaman statis di CDN Vercel** (gangguan singkat / wake-up container API gratis dikecualikan; `/api/v1/health` dipantau sebagai observabilitas). Data proyek dan leads punya backup otomatis minimal 1×/minggu **atau** ekspor manual berkala (JSON/CSV). |
| NFR-08 | Aksesibilitas — WCAG 2.1 AA | Rasio kontras aman, navigasi penuh dengan keyboard, atribut ARIA jelas pada form dan toggle bahasa, serta menghormati `prefers-reduced-motion` di `/lab`. |
| NFR-09 | SEO — metadata & indeksasi | Setiap halaman studi kasus dan catatan punya Open Graph / Twitter Card hasil **prerender saat build** (D1, dipicu ulang lewat deploy hook Vercel), disertai `sitemap.xml`, `robots.txt`, canonical dari `SITE_URL` (D4), dan tag `hreflang` dwibahasa pada URL `/en/...` & `/id/...` (D2). |
| NFR-10 | Kompatibilitas browser & viewport | Mendukung penuh 2 versi terbaru Chrome, Safari, Firefox, Edge. Responsif tanpa horizontal overflow dari 360 px (mobile) sampai 1920 px+ (desktop). |
| NFR-11 | Observabilitas — analytics privacy-first | Analitik ringan tanpa cookie banner (mis. Plausible, Umami, Vercel Analytics) untuk memantau kunjungan dan klik CTA utama (CV, GitHub, LinkedIn). |
| NFR-12 | Observabilitas — error logging | Backend mencatat structured error logs **tanpa** membocorkan data sensitif (password/token/PII) untuk memantau kegagalan pengiriman form atau gangguan endpoint admin. |

---

## 3. Strategi pengujian & verifikasi

- **Performa & aksesibilitas:** audit berkala dengan Lighthouse CI / DevTools pada `/`, `/projects`, dan `/lab`; uji navigasi keyboard manual dan simulasi `prefers-reduced-motion`.
- **Keamanan & anti-spam:** uji skenario gagal login berulang (rate limit), pengiriman form dengan honeypot terisi, serta payload XSS/SQLi dasar pada endpoint API.
- **Responsivitas & preview sosial:** cek tata letak di viewport 360 px, 768 px, 1280 px, 1440 px+; validasi Open Graph preview di debugger LinkedIn/X sebelum peluncuran produksi.

---

## 4. Peta jalan dokumen

| Urutan | Dokumen | Status |
|--------|---------|--------|
| 01 | Functional Requirements (FRD) | Selesai (v1.0) |
| 02 | Non-Functional Requirements (NFR) | Selesai (v1.0) |
| 03 | Tech Stack & System Design | Selesai (v1.0) |
| 04 | Database Schema & API Contract | Selesai (v1.0 + Addendum v1.1) |
| 05 | Rencana Implementasi & Backlog | Selesai (Draft kerja Fase 0–9) |
