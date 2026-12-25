# Log Keputusan Arsitektur & Proyek

Dokumen ini mencatat keputusan proyek (termasuk D1–D4 dari Fase 0) serta catatan teknis lintas fase yang dirujuk dari [05_IMPLEMENTATION_ROADMAP.md](./05_IMPLEMENTATION_ROADMAP.md).

**Tanggal mulai:** 21 Desember 2026  
**Status:** Keputusan Fase 0 disetujui pemilik proyek.

---

## Ringkasan Keputusan Fase 0

| ID | Tugas | Keputusan | Status | Tanggal |
|----|-------|-----------|--------|---------|
| D1 | P0-T01 | Prerender saat build + deploy hook Vercel saat konten publik berubah | Disetujui | 2026-12-21 |
| D2 | P0-T02 | Prefix URL per bahasa `/en/...` dan `/id/...` + `hreflang` & `x-default` | Disetujui | 2026-12-21 |
| D3 | P0-T03 | Notifikasi inquiry baru melalui bot Telegram | Disetujui | 2026-12-21 |
| D4 | P0-T04 | Mulai di `*.vercel.app` dengan satu variabel `SITE_URL` | Disetujui | 2026-12-21 |
| D5 | P0-T06 | Retensi data lead/inquiry maksimal 12 bulan (arsip/hapus setelah > 12 bulan) | Disetujui | 2026-12-21 |
| D6 | P0-T08 | Sub-repo lokal `portfolio-api/` dan `portfolio-web/` di dalam folder `project/` | Disetujui | 2026-12-21 |
| D7 | P8 | `docs/nfr-evidence.md` disimpan di `docs/` utama dan disinkronkan ke kedua repo (mengikuti pola D6) | Disetujui | 2026-12-22 |
| D8 | Redesain | Redesain UI via skill `uupm`: arah **Dark Bento + Swiss Grid**, font `Space Grotesk` + `Archivo` + `JetBrains Mono`; tahap 1 fokus Design System + Header/Footer + Beranda | Disetujui | 2026-12-25 |
| D9 | Deploy | Mode statis (`VITE_STATIC_MODE=true`) untuk deploy frontend-only di Vercel; `portfolio-api` tetap berjalan lokal sebagai CMS/API dev (Back4app Free men-expire URL dalam ~8 menit; Render Free berbagi 750 jam dengan project lama) | Disetujui | 2026-12-26 |

---

## Detail Keputusan

### D1 — SEO & Open Graph di SPA (`P0-T01`, Ref: NFR-09)

- **Keputusan:** Prerender halaman publik statis (termasuk `/projects/[slug]` dan `/notes/[slug]` untuk konten `public` dan `restricted`) saat proses build (`scripts/prerender.ts`). Setiap kali konten publik berubah lewat `/admin`, backend Laravel memicu deploy hook Vercel (`Services/SiteRebuildTrigger.php`) dengan debounce.
- **Alasan:** Crawler LinkedIn, WhatsApp, dan X tidak menjalankan JavaScript SPA. Prerender menghasilkan HTML statis dengan tag Open Graph, Twitter Card, canonical, dan `hreflang` yang langsung terbaca tanpa biaya fungsi runtime tambahan maupun risiko cold start pada request crawler.
- **Konsekuensi:**
  - `P3-T09` (`SiteRebuildTrigger.php`) wajib diimplementasikan.
  - `P8-T01` menggunakan `scripts/prerender.ts` (bukan `api/og.ts`).
  - Konten proyek berstatus `restricted` yang ikut di-prerender **hanya** boleh memakai field publik/anonim (`title`, `summary`, `restricted_summary`, `domain`, `tech_stack`).
  - Perubahan konten butuh waktu build singkat sebelum preview sosial/halaman ter-prerender ikut terbarui.
- **Alternatif yang ditolak:** Vercel Function khusus crawler/bot (menambah kompleksitas deteksi user-agent dan berpotensi memengaruhi konsistensi cache/kuota).

### D2 — Skema URL Dwibahasa (`P0-T02`, Ref: FR-04, FR-05, NFR-09)

- **Keputusan:** Menggunakan prefix bahasa eksplisit `/en/...` dan `/id/...` untuk halaman publik (mis. `/en/projects`, `/id/projects/slug`, `/en/contact`, `/id/lab`). Path `/` melakukan pengalihan berdasarkan preferensi `localStorage`, lalu header/preferensi `Accept-Language` browser (default ke `en` bila tidak terdeteksi — pastikan konsisten di router). Setiap halaman publik menyertakan tag `<link rel="alternate" hreflang="en">`, `hreflang="id"`, dan `hreflang="x-default"`.
- **Alasan:** `hreflang` membutuhkan URL berbeda untuk setiap bahasa agar mesin pencari dan tautan yang dibagikan konsisten.
- **Konsekuensi:**
  - `P4-T03` membangun routing dengan prefix `/en` dan `/id`; rute `/admin` tidak perlu prefix bahasa (atau mengikuti default UI).
  - Toggle bahasa (`FR-04`) mengganti prefix URL antara `/en` dan `/id`, memperbarui `localStorage`, dan **tetap mempertahankan** query string aktif (mis. `?domain=data-science`) serta isian form kontak yang belum dikirim.
  - `P8-T01` membuat `sitemap.xml` dengan entri untuk kedua prefix bahasa dan `hreflang`.
- **Alternatif yang ditolak:** Satu URL dengan state `localStorage` saja (tidak memenuhi kebutuhan `hreflang` NFR-09 dan tautan yang dibagikan selalu membuka bahasa default).

### D3 — Notifikasi Inquiry Baru (`P0-T03`, Ref: FR-14)

- **Keputusan:** Notifikasi inquiry baru dikirim ke pemilik proyek lewat **bot Telegram** (satu panggilan HTTP dari `app/Services/TelegramNotifier.php`).
- **Alasan:** Gratis (anggaran Rp 0), instan ke ponsel/desktop pemilik, dan tidak membutuhkan domain email terverifikasi.
- **Konsekuensi:**
  - `P2-T08` wajib diimplementasikan menggunakan token bot & chat ID dari variabel lingkungan (tidak pernah di-commit).
  - Kegagalan pengiriman notifikasi ke Telegram **hanya** dicatat di log terstruktur dan tidak menggagalkan respons `201 Created` untuk pengunjung.
  - Log error **tidak boleh** memuat isi `message`, email mentah, token bot, atau data sensitif lainnya (NFR-12).
  - Pesan Telegram memuat metadata ringkas (mis. ID inquiry, kategori, nama, status terkait proyek NDA jika ada, tautan ke `/admin/inquiries`) — rincian pesan penuh dibaca di `/admin` atau sesuaikan kebutuhan privasi di `P2-T08`.
  - Email notifikasi dan auto-reply ke pengirim ditunda ke backlog pasca-v1.0.
- **Alternatif yang ditolak:** Cek manual tanpa notifikasi (berisiko lead hiring/freelance terlambat dibalas); email SMTP/Resend (membutuhkan domain terverifikasi).

### D4 — Domain Produksi Awal (`P0-T04`, Ref: NFR-09)

- **Keputusan:** Mulai di subdomain gratis `*.vercel.app` untuk menjaga anggaran Rp 0. Seluruh URL absolut (canonical, Open Graph, Twitter Card, `sitemap.xml`, `robots.txt`, `SITE_URL` backend, serta `SANCTUM_STATEFUL_DOMAINS`) dibaca dari satu variabel lingkungan `SITE_URL`.
- **Alasan:** Menghindari biaya domain sebelum portofolio v1.0 selesai, sambil memastikan migrasi ke domain kustom nanti (`P9-T05`) cukup dengan mengubah konfigurasi dan rebuild.
- **Konsekuensi:**
  - Tidak boleh ada hardcoded domain produksi di kode frontend maupun backend.
  - Kuki autentikasi `/admin` tetap bersifat first-party lewat proxy Vercel Opsi A (`04_DB_SCHEMA_API_CONTRACT.md` §5.3).

### D5 — Retensi Data Lead & Kebijakan Privasi (`P0-T06`, Ref: NFR-06, NFR-11)

- **Keputusan:** Inquiry/lead yang berusia lebih dari **12 bulan** diarsipkan atau dihapus (detail operasional dan draf halaman `/privacy` EN/ID dicatat di [data-retention.md](./data-retention.md)).

### D6 — Penempatan Dua Repositori Lokal (`P0-T08`)

- **Keputusan:** Membuat kedua repositori sebagai sub-repo git mandiri di dalam folder kerja ini:
  - `project/portfolio-api/` (repo Laravel API, `git init` branch `main`)
  - `project/portfolio-web/` (repo React + Vite, `git init` branch `main`)
- **Catatan struktur:** Salinan dokumen `docs/` disimpan di kedua repo agar keduanya tetap mandiri saat didorong ke dua repositori GitHub terpisah. Folder `docs/` tingkat atas di `project/` dipertahankan sebagai salinan kerja utama sampai pemilik memindahkan atau menghubungkan remote GitHub.
- **Alternatif:** Memisahkan keduanya di luar folder `project/` sejak awal (dapat dilakukan kapan saja dengan memindahkan folder karena keduanya sudah memiliki `.git` sendiri).

---

## Catatan Terbuka (Menunggu Fase / Input Pemilik)

| Area | ID | Keterangan | Status |
|------|----|------------|--------|
| Akun eksternal & email Git | P0-T07 | `git config --local user.email` pada kedua repo telah disetel ke `aryaganendra16@gmail.com`. `TODO(owner)`: buat repo GitHub (`portfolio-web`, `portfolio-api`), akun Vercel Hobby, Render/Koyeb, Neon/Supabase, dan bot Telegram. | Menunggu pemilik (akun cloud) |
| Ekspor PNG wireframe | P0-T08 | Folder `portfolio-web/design/html/` sudah terisi wireframe HTML (bundel asli + 5 ekspor HTML statis). `portfolio-web/design/png/` masih kosong (`.gitkeep`). `TODO(owner)`: ekspor PNG 5 halaman dari tool wireframe atau browser. | Menunggu pemilik |
| Inventaris konten | P0-T09 | Template di [content-inventory.md](./content-inventory.md). `TODO(owner)`: isi proyek nyata, bio EN/ID, foto profil, pengalaman/pendidikan, CV PDF EN/ID. | Berjalan paralel |
| Waktu cold start | P1-T10 | Catat waktu cold start container Laravel dan database (Neon/Supabase) setelah deploy Fase 1. | Menunggu Fase 1 |
| Spesifikasi simulasi `/lab` | P6-T01 | Usulan rate limiter token bucket & threshold explorer dicatat di `docs/lab-spec.md` setelah disetujui pemilik. | Menunggu Fase 6 |
| Lokasi `docs/nfr-evidence.md` | P8 | Diputuskan mengikuti pola D6: master di `docs/nfr-evidence.md`, disalin ke `portfolio-api/docs/` dan `portfolio-web/docs/`. | Selesai (D7) |

### D9 — Frontend-Only Static Deploy di Vercel + API Lokal (26 Desember 2026)

- **Keputusan:** Untuk v1.0 di anggaran Rp 0, hanya **`portfolio-web`** yang di-deploy ke **Vercel Hobby** menggunakan mode statis (`VITE_STATIC_MODE=true`, dijalankan otomatis lewat `buildCommand: "npm run build:static"` di `vercel.json`). Repo **`portfolio-api`** tetap dipertahankan utuh di lokal (`http://127.0.0.1:8000`) untuk pengembangan dan CMS lokal.
- **Latar belakang:** Pengujian deploy `portfolio-api` ke Back4app (`back4.app`) Free menunjukkan container dan domain otomatis dimatikan setelah ~8 menit (`The Back4app custom domain has expired for free plan` → `DEPLOYMENT DESTROYED`). Koyeb Free mewajibkan kartu kredit (hold \$29), sedangkan Render Free pemilik sudah digunakan oleh project lain yang memakai monitor UptimeRobot 24/7 sehingga berisiko melampaui kuota bersama 750 jam/bulan.
- **Konsekuensi:**
  - Rewrite proxy `/api/v1/*` dan `/sanctum/*` ke Back4app dihapus dari `portfolio-web/vercel.json`.
  - Halaman publik (katalog proyek, detail proyek, catatan, detail catatan, settings) langsung membaca `src/data/snapshot.seed.json` dan `src/data/static-details.json` tanpa request API gagal dan tanpa banner peringatan API.
  - Proyek berstatus `restricted` (NDA) tetap dijaga ketat di `scripts/sync-static.ts` maupun `getStaticProjectBySlug()` agar tidak pernah memuat `context`, `architecture`, `tradeoffs`, `results`, `metrics`, `repo_url`, `demo_url`, atau `cover_image_url`.
  - Halaman `/contact` pada mode statis menampilkan kontak langsung (`mailto:` / GitHub / LinkedIn) menggantikan submit `POST /api/v1/inquiries`.
  - Panel `/admin` hanya dipakai secara lokal (`npm run dev` → `127.0.0.1:8000`). Sinkronisasi konten ke Vercel dilakukan lewat `SNAPSHOT_API_URL=http://127.0.0.1:8000 npm run sync:static`, lalu commit & push `src/data/snapshot.seed.json` dan `src/data/static-details.json`.
