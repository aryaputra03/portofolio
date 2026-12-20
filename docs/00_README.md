# Personal Engineering Portfolio Platform — Dokumen Perencanaan (untuk AI Agent)

Paket ini berisi dokumen perencanaan v1.0 yang telah disetujui pemilik proyek beserta **Addendum v1.1** (keputusan Fase 0). Baca berurutan sebelum menulis kode.

## Urutan baca

| No | Berkas | Isi | Dipakai untuk |
|----|--------|-----|---------------|
| 01 | `01_FRD.md` | Apa yang harus dilakukan sistem (FR-01 s.d. FR-17) | Perilaku fitur & kriteria penerimaan |
| 02 | `02_NFR.md` | Seberapa baik sistem harus bekerja (NFR-01 s.d. NFR-12) | Performa, keamanan, aksesibilitas, SEO |
| 03 | `03_TECH_STACK_SYSTEM_DESIGN.md` | Teknologi & arsitektur | Pilihan library, hosting, batas keamanan |
| 04 | `04_DB_SCHEMA_API_CONTRACT.md` | Skema PostgreSQL & kontrak REST API | Migrasi, model, endpoint, tipe data frontend |
| 05 | `05_IMPLEMENTATION_ROADMAP.md` | Rencana implementasi berfase & struktur folder | Urutan kerja, branch, penempatan berkas |
| — | `decisions.md` | Log keputusan D1–D4, retensi, dan catatan lintas fase | Acuan keputusan pemilik |
| — | `addendum-v1.1.md` | Rekonsiliasi inkonsistensi & pembaruan v1.1 | Perubahan resmi pasca-v1.0 |
| — | `data-retention.md` | Retensi inquiry 12 bulan & draf `/privacy` EN/ID | Kepatuhan NFR-06/NFR-11/NFR-12 |
| — | `content-inventory.md` | Template inventarisasi konten P0-T09 | Pengumpulan proyek, bio, CV |
| — | `Wireframe Portofolio v1.0.html` | Bundel wireframe 5 halaman publik | Referensi visual & tata letak |

## Ringkasan proyek

- Pemilik: software engineer dengan kemampuan data science dan S1 Teknik Elektro (Sistem Kontrol).
- Tujuan situs: melamar kerja (60%) dan menarik klien freelance (40%).
- Bahasa situs: dwibahasa `EN | ID`.
- Arsitektur: **dua repositori terpisah**: SPA React + Vite (Vercel) dan REST API Laravel (container gratis) dengan PostgreSQL gratis.
- Anggaran: **Rp 0** (hanya free tier). Pemilik juga memakai proyek ini untuk belajar PHP/Laravel.

## Aturan prioritas jika ada konflik antar dokumen

1. **Skema database dan bentuk endpoint/respons API:** `04_DB_SCHEMA_API_CONTRACT.md` adalah sumber kebenaran.
2. **Perilaku fitur dan kriteria penerimaan:** `01_FRD.md`.
3. **Target terukur (performa, keamanan, a11y):** `02_NFR.md`.
4. **Pilihan teknologi dan hosting:** `03_TECH_STACK_SYSTEM_DESIGN.md`.

## Konvensi

- ID kebutuhan: `FR-xx` (fungsional), `NFR-xx` (non-fungsional). Rujuk ID ini di commit message, nama test, dan komentar kode.
- Kode, nama tabel, nama field, dan path ditulis dalam bahasa Inggris; teks antarmuka dan dokumen dalam bahasa Indonesia/Inggris.
- Nilai enum selalu **huruf kecil** di database dan API (`public`, `restricted`, `new`, dst.). Penulisan `PUBLIC`/`RESTRICTED` di FRD hanyalah label tampilan.

## Inkonsistensi yang sudah diketahui (ikuti keputusan di sini)

| Topik | Yang tertulis | Gunakan |
|-------|---------------|---------|
| Path API | Dokumen 03 menulis `/api/inquiries` dan `/api/health` | `/api/v1/inquiries` dan `/api/v1/health` (dokumen 04) |
| Jumlah proyek | FRD menyebut 4–8 di satu bagian dan 5–10 di bagian lain | Anggap batas atas 10 proyek; tidak ada validasi jumlah di v1.0 |
| Rute catatan | `/notes/{slug}` ada di API (04) tetapi tidak di tabel FR-01 | Implementasikan sesuai dokumen 04 |
| CORS vs proxy | Dokumen 03 menulis CORS ketat; dokumen 04 mengasumsikan proxy Vercel (Opsi A) | Bangun dengan proxy Vercel (rewrite `/api/v1/*` dan `/sanctum/*` ke Laravel); CORS tetap dipasang sebagai lapisan cadangan |

## Keputusan yang sudah dikunci (Addendum v1.1 — Fase 0)

Seluruh item terbuka v1.0 telah diputuskan pemilik pada 21 Desember 2026 (lihat [decisions.md](./decisions.md) dan [addendum-v1.1.md](./addendum-v1.1.md)):

1. **D1 — SEO/Open Graph di SPA:** prerender halaman proyek dan catatan saat build (`scripts/prerender.ts`), lalu Laravel memanggil deploy hook Vercel saat konten publik berubah (`Services/SiteRebuildTrigger.php`).
2. **D2 — `hreflang` vs URL bahasa:** prefix `/en/...` dan `/id/...`; `/` mengarahkan berdasarkan `localStorage`, lalu `Accept-Language`; pasang `hreflang` + `x-default`.
3. **D3 — Notifikasi inquiry baru:** bot Telegram (gratis, satu HTTP call).
4. **D4 — Domain:** mulai di `*.vercel.app`; gunakan variabel `SITE_URL` untuk canonical, OG, sitemap, robots, dan domain cookie/stateful.

## Hal yang sebaiknya tetap dilakukan (sudah diwajibkan di Addendum v1.1)

- Konfigurasi **trusted proxy** di Laravel agar IP pengunjung asli terbaca di balik proxy Vercel. Tanpa ini, rate limit dan `ip_hash` menganggap semua pengunjung satu IP.
- Target NFR-03 (p95 ≤ 300 ms) dan NFR-07 (uptime ≥ 99,5%) berlaku untuk halaman statis di CDN. Request API pertama setelah cold start dikecualikan (lihat dokumen 03 bagian 3).

## Di luar ruang lingkup dokumen ini

Konten teks portofolio final (bio, studi kasus — template di [content-inventory.md](./content-inventory.md)), manajemen secret produksi, dan spesifikasi rinci simulator `/lab` (`P6-T01`) masih menunggu input pemilik. Desain visual/wireframe publik sudah tersedia di `Wireframe Portofolio v1.0.html` (ekspor & token di `portfolio-web/design/`).
