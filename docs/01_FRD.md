# Functional Requirements Document (FRD)

**Personal Engineering Portfolio Platform — Versi 1.1 (Approved Scope + Addendum v1.1)**
Dokumen Perencanaan Teknis • Fase 1 • Tanggal: 20 Desember 2026 (diperbarui 21 Desember 2026) • Status: Approved

| Atribut | Nilai |
|---------|-------|
| Profil pemilik | Software Engineer • Data Science • S1 Teknik Elektro (Sistem Kontrol) |
| Target audiens | 60% Hiring (rekruter / engineering manager) • 40% Freelance (klien) |
| Bahasa sistem | Dwibahasa `EN`/`ID`, prefix URL `/en/...` & `/id/...` (D2), toggle instan |
| Arsitektur halaman | Hybrid Multi-Page: `/`, `/[locale]/projects`, `/[locale]/projects/[slug]`, `/[locale]/notes`, `/[locale]/notes/[slug]`, `/[locale]/lab`, `/[locale]/contact`, `/[locale]/privacy`, `/admin` |

**Tujuan dokumen:** mengunci seluruh kebutuhan fungsional (apa yang harus dilakukan sistem) sebagai acuan baku sebelum NFR, Tech Stack, System Design, Database Schema, dan API Contract.

---

## 1. Keputusan arsitektur yang disetujui

| Aspek desain | Keputusan final | Alasan & dampak teknis |
|--------------|-----------------|------------------------|
| Struktur halaman | Hybrid Multi-Page | Beranda (`/`) ringkas dan mudah dipindai dalam 30 detik oleh rekruter; studi kasus (`/projects/[slug]`), playground (`/lab`), dan admin (`/admin`) dipisah agar first load cepat dan ramah SEO. |
| Artefak & privasi | Publik + flag NDA Request ringan | 4–8 proyek utama terbuka publik. Proyek klien sensitif memakai status `RESTRICTED` (ringkasan anonim + tombol *Request NDA Walkthrough* ke form inquiry yang sama) tanpa autentikasi tamu yang rumit. |
| Sinyal pembuktian | Pengalaman, pendidikan, dan catatan teknis | Menampilkan linimasa kerja, gelar S1 Teknik Elektro (Sistem Kontrol), serta *Engineering Notes* singkat. Widget testimoni ditunda; tautan GitHub dipasang langsung per proyek agar bebas rate limit API eksternal. |

---

## 2. Kebutuhan fungsional

| ID | Modul / fitur | Deskripsi & kriteria penerimaan |
|----|---------------|---------------------------------|
| FR-01 | Navigasi publik | Navigasi ke Beranda (`/[locale]`), Katalog Proyek (`/[locale]/projects`), Lab Interaktif (`/[locale]/lab`), Catatan Teknis (`/[locale]/notes` dan detail `/[locale]/notes/[slug]`), Kontak (`/[locale]/contact`), Privasi (`/[locale]/privacy`), serta utilitas toggle bahasa `EN`/`ID`. |
| FR-02 | Hero & prioritas CTA (`/`) | Menampilkan positioning statement dwibahasa, status ketersediaan, dan urutan aksi: (1) **Primary:** Unduh/Buka CV (PDF `EN` / `ID`); (2) **Secondary:** GitHub & LinkedIn; (3) **Tertiary:** Project Brief / Jadwal Diskusi (`/contact`). |
| FR-03 | Pengalaman & pendidikan | Beranda menampilkan linimasa pengalaman kerja dan latar belakang pendidikan (S1 Teknik Elektro — Sistem Kontrol) yang dihubungkan jelas dengan kompetensi Software Engineering dan Data Science. |
| FR-04 | Toggle bahasa instan | Pengguna dapat mengganti `EN` ↔ `ID` kapan saja (mengubah prefix URL `/en` ↔ `/id` sesuai D2). Seluruh label UI, copy hero, deskripsi proyek, dan pesan validasi berubah seketika **tanpa me-reset filter (query string) atau isian form aktif**. |
| FR-05 | Persistensi bahasa | Preferensi bahasa terakhir disimpan di `localStorage` dan disinkronkan dengan prefix URL (`/en/...`, `/id/...`). Path `/` mengarahkan pengguna berdasarkan `localStorage`, lalu `Accept-Language`. |
| FR-06 | Fallback terjemahan | Jika proyek atau catatan belum punya terjemahan di salah satu bahasa, tampilkan konten bahasa utama (`EN`) disertai penanda kecil bahasa asli. |
| FR-07 | Katalog & filter domain | Menampilkan 4–8 proyek kurasi (batas atas asumsi API 10 proyek, tanpa validasi jumlah di v1.0) dengan filter domain (`ALL`, Software Engineering, Data Science, Control Systems) yang **tersinkron dengan query string URL** (mis. `?domain=data-science`) agar mudah dibagikan. |
| FR-08 | Detail studi kasus | `/projects/[slug]` memuat struktur baku: Konteks & Masalah, Arsitektur / Keputusan Teknis, Trade-off, Hasil / Metrik, daftar tech stack, serta tautan repositori GitHub atau live demo. |
| FR-09 | Visibilitas & mode NDA | Status proyek: `PUBLIC`; `RESTRICTED` (ringkasan anonim + tombol *Request NDA Walkthrough* menuju `/contact` dengan subjek terisi otomatis); `DRAFT` (khusus admin). |
| FR-10 | Interactive Lab (`/lab`) | 1–2 simulasi ringan tanpa login: **Backend** (mis. simulator Rate Limiter / caching & latency) dan **Machine Learning** (mis. threshold & confusion matrix explorer untuk precision, recall, F1-score). |
| FR-11 | Fallback aksesibilitas lab | Setiap simulasi wajib punya fallback ringkasan statis / mode hemat gerak untuk pengguna dengan `prefers-reduced-motion: reduce`. |
| FR-12 | Form kontak & brief | `/contact` menyediakan: Nama, Email, Kategori (`Hiring` / `Freelance Project` / `NDA Request`), Estimasi Budget/Timeline (opsional, tampil saat kategori Freelance Project), dan Pesan. |
| FR-13 | Validasi & anti-spam | Validasi format di sisi klien **dan** server, honeypot, rate limit per IP, serta umpan balik konfirmasi/galat dalam bahasa aktif (`EN`/`ID`). |
| FR-14 | Penyimpanan lead | Setiap inquiry valid disimpan di database dengan status awal `NEW` dan timestamp pengiriman. |
| FR-15 | Autentikasi admin | `/admin` dan seluruh endpoint mutasi (CRUD konten, pengelolaan lead) wajib dilindungi autentikasi khusus pemilik (single-admin). |
| FR-16 | CMS proyek & catatan | Admin dapat membuat, mengubah, menghapus, mengatur urutan *featured*, mengubah status (`DRAFT` / `PUBLIC` / `RESTRICTED`), dan mengelola konten dwibahasa (`EN` & `ID`) untuk proyek dan catatan teknis. |
| FR-17 | Manajemen inquiry | Admin dapat melihat daftar inquiry, memfilter berdasarkan kategori/status, menambah catatan internal, dan memperbarui status (alur anjuran UI: `NEW` → `REPLIED` → `SCHEDULED` → `ARCHIVED`; API menerima perpindahan ke status valid mana pun). |

---

## 3. Batasan ruang lingkup v1.0 (out of scope)

- **Export CV otomatis:** tidak ada generator PDF/JSON CV dinamis dari database; CV memakai file PDF statis terkurasi.
- **Integrasi eksternal lanjutan:** RSS feed, sinkronisasi penyimpanan cloud pihak ketiga, dan penarikan metrik GitHub berbasis API real-time ditunda.
- **Multi-user & komentar:** tidak ada registrasi akun publik, komentar artikel, atau autentikasi tamu untuk proyek NDA.

---

## 4. Peta jalan dokumen

| Urutan | Dokumen | Status |
|--------|---------|--------|
| 01 | Functional Requirements (FRD) | Selesai (v1.0) |
| 02 | Non-Functional Requirements (NFR) | Selesai (v1.0) |
| 03 | Tech Stack & System Design | Selesai (v1.0) |
| 04 | Database Schema & API Contract | Selesai (v1.0 + Addendum v1.1) |
| 05 | Rencana Implementasi & Backlog | Selesai (Draft kerja Fase 0–9) |
