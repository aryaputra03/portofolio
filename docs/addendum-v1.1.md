# Addendum v1.1 — Rekonsiliasi & Keputusan Fase 0

**Personal Engineering Portfolio Platform**  
Tanggal: 21 Desember 2026 • Tugas: `P0-T05` • Status: Disetujui pemilik proyek  
Mengacu pada: `00_README.md` s.d. `05_IMPLEMENTATION_ROADMAP.md` (v1.0) dan [decisions.md](./decisions.md).

Addendum ini menutup seluruh item terbuka dari `00_README.md` v1.0, menyelaraskan inkonsistensi antar dokumen perencanaan, dan mengklarifikasi cakupan metrik NFR pada arsitektur *free tier*.

---

## 1. Perbaikan Inkonsistensi Antar Dokumen

| No | Topik | Kondisi di v1.0 | Ketetapan v1.1 (berlaku final) | Dokumen diperbarui |
|----|-------|-----------------|-------------------------------|--------------------|
| 1 | Prefix path API | `03_TECH_STACK_SYSTEM_DESIGN.md` menulis `/api/inquiries` & `/api/health` | Seluruh endpoint API memakai prefix `/api/v1` (mis. `/api/v1/inquiries`, `/api/v1/health`). `/sanctum/csrf-cookie` tetap tanpa `/api/v1`. | `03_TECH_STACK_SYSTEM_DESIGN.md` |
| 2 | Jumlah proyek | `01_FRD.md` menyebut `4–8 proyek` di §1 dan `5–10 proyek` di FR-07 | Panduan kurasi portofolio adalah **4–8 proyek** dengan batas atas asumsi API **10 proyek** tanpa validasi hard-limit di v1.0. | `01_FRD.md` |
| 3 | Rute catatan teknis | `/notes/{slug}` ada di `04_DB_SCHEMA_API_CONTRACT.md`, belum eksplisit di FR-01 | Rute `/notes` dan `/notes/[slug]` (dengan prefix bahasa `/en/notes/[slug]`, `/id/notes/[slug]`) masuk cakupan FR-01. | `01_FRD.md` |
| 4 | Rate limit inquiry | `02_NFR.md` (NFR-06) menulis `3–5 pengiriman/jam` | Dikunci **5 pengiriman/jam per IP (`ip_hash`)** sesuai `04` §6.1 dan `05` P2-T07. | `02_NFR.md` |
| 5 | Jumlah dokumen di README | `00_README.md` menyebut `4 dokumen perencanaan` | Paket saat ini terdiri dari `00`–`05`, wireframe HTML, serta dokumen Fase 0 (`decisions.md`, `addendum-v1.1.md`, `data-retention.md`, `content-inventory.md`). | `00_README.md` |
| 6 | Alur status inquiry | FR-17 menampilkan panah `NEW → REPLIED → SCHEDULED → ARCHIVED` | Urutan panah adalah alur anjuran di UI; API menerima perpindahan ke status valid mana pun (`new`, `replied`, `scheduled`, `archived`). | `01_FRD.md` |

---

## 2. Klarifikasi Cakupan NFR (Arsitektur Free Tier)

- **NFR-03 (p95 ≤ 300 ms untuk 50–100 concurrent users):** Target ini berlaku untuk **halaman statis, aset, dan snapshot JSON yang disajikan melalui CDN Vercel** (serta respons API hangat/ter-cache). Request API pertama setelah *cold start* container (Render/Koyeb) maupun wake-up compute database (Neon/Supabase) **dikecualikan** dari SLA 300 ms dan ditangani lewat kontrak cold start (`04` §5.4).
- **NFR-07 (uptime ≥ 99,5%):** Berlaku untuk **halaman statis di CDN Vercel**. Gangguan singkat atau jeda wake-up pada container API gratis dikecualikan; endpoint `GET /api/v1/health` dipantau oleh uptime monitor sebagai alat observabilitas.

---

## 3. Kewajiban Infrastruktur: Proxy Vercel & Trusted Proxy

- **Arsitektur komunikasi utama:** **Opsi A — Proxy lewat Vercel** (`04` §5.3). Berkas `vercel.json` meneruskan `/api/v1/:path*` dan `/sanctum/:path*` ke host Laravel sehingga browser hanya berinteraksi dengan satu origin dan cookie autentikasi Sanctum menjadi *first-party* (aman dari pembatasan ITP Safari).
- **CORS cadangan:** Konfigurasi CORS ketat di Laravel (hanya origin produksi dari `SITE_URL` dan `localhost` pengembangan) tetap dipasang sebagai lapisan cadangan.
- **Trusted proxies (wajib):** Laravel berada di belakang proxy Vercel dan proxy container PaaS; konfigurasi *trusted proxies* wajib disetel di `bootstrap/app.php` pada Fase 1 (`P1-T03`) agar IP pengunjung asli terbaca. Tanpa konfigurasi ini, rate limiter login/inquiry dan `ip_hash` akan menganggap semua pengunjung berasal dari satu IP.

---

## 4. Keputusan Fase 0 yang Diadopsi (D1–D4 & Retensi)

Detail pertimbangan lengkap berada di [decisions.md](./decisions.md).

1. **D1 (SEO / Open Graph):** Prerender halaman publik (termasuk `/projects/[slug]` dan `/notes/[slug]`) saat build + deploy hook Vercel yang dipicu Laravel (debounced) setiap konten publik berubah.
2. **D2 (URL bahasa & `hreflang`):** Prefix `/en/...` dan `/id/...`; `/` mengarahkan berdasarkan `localStorage` lalu `Accept-Language`; setiap halaman publik memasang `hreflang="en"`, `hreflang="id"`, dan `x-default`. Toggle bahasa (`FR-04`) mengubah prefix URL sambil mempertahankan query string aktif dan isian form.
3. **D3 (Notifikasi inquiry baru):** Bot Telegram (satu HTTP call, kegagalan hanya dicatat log tanpa menggagalkan `201 Created` dan tanpa menulis PII/isi pesan ke log).
4. **D4 (Domain):** Mulai di `*.vercel.app`; seluruh URL absolut (canonical, OG, sitemap, robots, `SANCTUM_STATEFUL_DOMAINS`) dibaca dari satu variabel lingkungan `SITE_URL`.
5. **Retensi data lead (`P0-T06`):** Inquiry/lead yang berusia lebih dari **12 bulan** diarsipkan atau dihapus (rujuk [data-retention.md](./data-retention.md)).

---

## 5. Pelengkap Kontrak Validasi untuk `notes` (Melengkapi `04` §7)

Pada `04_DB_SCHEMA_API_CONTRACT.md` §7, aturan validasi eksplisit sudah ditulis untuk `inquiries` dan `projects`, namun belum untuk `notes`. Aturan berikut berlaku untuk `POST/PUT /api/v1/admin/notes` (`P3-T05`):

| Aturan | Detail |
|--------|--------|
| `slug` | Wajib saat membuat, unik di tabel `notes` (termasuk record yang di-soft-delete), format kebab-case `^[a-z0-9]+(-[a-z0-9]+)*$`. Perubahan slug pada catatan `public` harus memunculkan peringatan perubahan URL di UI. |
| `status` | Hanya `draft` atau `public` (tidak ada `restricted`). `published_at` diisi otomatis saat pertama kali keluar dari `draft`. |
| `tags` | Array string opsional (default `[]`), maks. 10 item, tiap item maks. 40 karakter. |
| Terjemahan `en` | Wajib (bahasa utama, FR-06): `title` (≤ 160), `excerpt` (≤ 400), dan `body` wajib terisi. |
| Terjemahan `id` | Opsional. Jika disertakan, `title`, `excerpt`, dan `body` wajib terisi. |
| Sanitasi Markdown | `body` disimpan sebagai Markdown dan wajib di-render dengan sanitasi HTML ketat di frontend (mencegah XSS, NFR-06). |

---

## 6. Pembaruan Terkait di Dokumen Lain

- `00_README.md` — daftar dokumen diperbarui, bagian "Hal yang BELUM diputuskan" dialihkan ke status selesai (Addendum v1.1), rujukan ke `decisions.md` & `addendum-v1.1.md`.
- `01_FRD.md` — FR-01 menambahkan `/notes/[slug]`, FR-04/FR-05 diselaraskan dengan prefix URL D2, FR-07 & §1 konsisten dengan batas atas 10 proyek, FR-17 menegaskan urutan status sebagai anjuran UI.
- `02_NFR.md` — NFR-03 & NFR-07 memuat catatan pengecualian cold start, NFR-06 dikunci ke 5 pengiriman/jam per IP, NFR-09 merujuk D1/D2/D4.
- `03_TECH_STACK_SYSTEM_DESIGN.md` — catatan endpoint `/api/v1`, proxy Vercel Opsi A, dan notifikasi Telegram (D3) / prerender build hook (D1).
- `04_DB_SCHEMA_API_CONTRACT.md` — menambahkan rujukan Addendum v1.1, aturan validasi `notes`, serta catatan keputusan D1–D4 & retensi 12 bulan.
