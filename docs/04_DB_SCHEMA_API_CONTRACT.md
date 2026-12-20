# Database Schema & API Contract

**Personal Engineering Portfolio Platform — Versi 1.1 (Laravel + PostgreSQL + REST JSON + Addendum v1.1)**
Dokumen Perencanaan Teknis • Fase 4 • Tanggal: 20 Desember 2026 (diperbarui 21 Desember 2026) • Status: Approved
Acuan: FRD v1.0, NFR v1.0, Tech Stack & System Design v1.0

| Atribut | Nilai |
|---------|-------|
| Database | PostgreSQL (Supabase / Neon free tier), dikelola lewat migrasi Laravel |
| Gaya API | REST JSON, prefix `/api/v1`, envelope `data` / `meta` / `error` |
| Autentikasi admin | Laravel Sanctum mode SPA (session cookie HttpOnly, Secure, SameSite) + CSRF token |

**Tujuan:** kontrak kerja antara Laravel API (migrasi, validasi, auth) dan React + Vite (katalog, filter domain, toggle `EN`/`ID`, `/admin`, `/contact`). Frontend dan backend dapat dikerjakan paralel selama kontrak ini tidak berubah.

---

## 1. Keputusan desain yang disetujui

| Aspek | Keputusan final | Alasan & dampak |
|-------|-----------------|-----------------|
| Konten dwibahasa | Tabel utama + tabel terjemahan (`project_translations`, `note_translations`), kolom `locale` (`en` atau `id`), unique `(parent_id, locale)` | Fallback FR-06 sederhana; bahasa baru bisa ditambah tanpa mengubah skema. |
| Taksonomi domain | Satu `domain` utama per proyek (`software-engineering`, `data-science`, `control-systems`) + `tech_stack` JSONB (array string) | Filter `?domain=` konsisten (FR-07); detail teknis fleksibel. |
| Konten case study | Kolom teks terpisah per bahasa di `project_translations`: `context`, `architecture`, `tradeoffs`, `results`; `metrics` JSONB | Editor `/admin` dan renderer `/projects/[slug]` memakai struktur baku FR-08. |
| Lead & metadata | `inquiries` menyimpan `project_id` (nullable), `locale`, `ip_hash`, `user_agent` | NDA walkthrough terhubung ke proyek; IP mentah tidak disimpan. |
| Pengaturan & CV | Tabel `site_settings` (key–value JSONB): URL CV EN/ID, versi, tautan profil | Ganti CV tanpa redeploy frontend. |
| Konvensi API | `/api/v1`, envelope standar, header `X-Request-Id` & `Retry-After`, status 422/429/503 eksplisit | State loading dan error frontend jujur dan konsisten dengan NFR. |
| Default tambahan | Primary key `bigint` identity; **soft delete** pada `projects`, `notes`, `inquiries`; semua waktu `timestamptz` (UTC) | Dipilih yang paling sederhana; bisa diganti (mis. UUID) sebelum migrasi pertama dibuat. |

---

## 2. Gambaran relasi (ERD ringkas)

```
users (1 admin)                      site_settings (key -> value JSONB)

projects 1 ----< project_translations   (unique project_id + locale)
    |
    +--- 0..1 ----< inquiries           (project_id nullable, ON DELETE SET NULL)

notes    1 ----< note_translations      (unique note_id + locale)

Tabel sistem Laravel: sessions, cache, cache_locks
(filesystem container ephemeral -> session & cache memakai driver database)
```

Linimasa pengalaman, riwayat pendidikan, dan teks hero pada v1.0 tetap di berkas i18n frontend (FR-16 hanya mencakup proyek dan catatan), sehingga **tidak ada tabelnya**.

---

## 3. Skema database

Enum diimplementasikan sebagai `varchar` + `CHECK` constraint (bukan enum native PostgreSQL) agar migrasi Laravel mudah diubah. Nilai enum **huruf kecil** di database dan API.

### 3.1 `users` (single admin)

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| id | bigint | PK, identity | |
| name | varchar(100) | NOT NULL | Nama admin |
| email | varchar(255) | NOT NULL, UNIQUE | Login admin |
| password | varchar(255) | NOT NULL | Hash Argon2id / bcrypt; tidak pernah dikembalikan API |
| remember_token | varchar(100) | NULL | Bawaan Laravel |
| created_at, updated_at | timestamptz | NOT NULL | |

Akun dibuat lewat seeder dari variabel lingkungan (`ADMIN_EMAIL`, `ADMIN_PASSWORD`). **Tidak ada endpoint registrasi.**

### 3.2 `projects`

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| id | bigint | PK, identity | |
| slug | varchar(120) | NOT NULL, UNIQUE, CHECK `^[a-z0-9]+(-[a-z0-9]+)*$` | Dipakai di URL `/projects/[slug]` |
| domain | varchar(32) | NOT NULL, CHECK in (`software-engineering`, `data-science`, `control-systems`) | Domain utama untuk filter |
| status | varchar(16) | NOT NULL, default `draft`, CHECK in (`draft`, `public`, `restricted`) | Aturan visibilitas di bagian 4 |
| is_featured | boolean | NOT NULL, default false | Tampil di beranda |
| sort_order | integer | NOT NULL, default 0 | Urutan tampil (kecil ke besar) |
| tech_stack | jsonb | NOT NULL, default `[]` | Array string, mis. `["Python","FastAPI"]` |
| repo_url, demo_url | varchar(255) | NULL | Tautan GitHub / live demo (disembunyikan saat `restricted`) |
| cover_image_url | varchar(500) | NULL | URL gambar di storage/CDN |
| year | smallint | NULL | Tahun proyek |
| published_at | timestamptz | NULL | Diisi saat pertama kali keluar dari `draft` |
| created_at, updated_at | timestamptz | NOT NULL | |
| deleted_at | timestamptz | NULL | Soft delete |

### 3.3 `project_translations`

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| id | bigint | PK, identity | |
| project_id | bigint | NOT NULL, FK `projects.id` ON DELETE CASCADE | |
| locale | char(2) | NOT NULL, CHECK in (`en`, `id`) | UNIQUE (`project_id`, `locale`) |
| title | varchar(160) | NOT NULL | |
| summary | varchar(400) | NOT NULL | Dipakai di kartu katalog |
| restricted_summary | text | NULL | Ringkasan anonim untuk status `restricted` |
| context, architecture, tradeoffs, results | text | NULL | Empat bagian baku studi kasus (FR-08); Markdown terbatas |
| metrics | jsonb | NOT NULL, default `[]` | `[{"label":"F1-score","value":"0.91"}]` |
| created_at, updated_at | timestamptz | NOT NULL | |

### 3.4 `notes` dan `note_translations`

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| notes.id | bigint | PK, identity | |
| notes.slug | varchar(120) | NOT NULL, UNIQUE | Format sama dengan `projects.slug` |
| notes.status | varchar(16) | NOT NULL, default `draft`, CHECK in (`draft`, `public`) | Catatan tidak punya mode `restricted` |
| notes.tags | jsonb | NOT NULL, default `[]` | Array string |
| notes.published_at, created_at, updated_at, deleted_at | timestamptz | `published_at` & `deleted_at` NULL | |
| note_translations.id | bigint | PK, identity | |
| note_translations.note_id | bigint | NOT NULL, FK `notes.id` ON DELETE CASCADE | |
| note_translations.locale | char(2) | NOT NULL, CHECK in (`en`, `id`) | UNIQUE (`note_id`, `locale`) |
| note_translations.title | varchar(160) | NOT NULL | |
| note_translations.excerpt | varchar(400) | NOT NULL | |
| note_translations.body | text | NOT NULL | Markdown; di-render dan disanitasi di frontend |

### 3.5 `inquiries` (lead tracker)

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| id | bigint | PK, identity | |
| name | varchar(100) | NOT NULL | |
| email | varchar(255) | NOT NULL | |
| category | varchar(16) | NOT NULL, CHECK in (`hiring`, `freelance`, `nda`) | Sesuai FR-12 |
| message | text | NOT NULL | Maks. 2000 karakter (divalidasi di API) |
| budget_range | varchar(100) | NULL | Hanya relevan untuk kategori `freelance` |
| project_id | bigint | NULL, FK `projects.id` ON DELETE SET NULL | Terisi saat permintaan NDA dari halaman proyek |
| locale | char(2) | NOT NULL, CHECK in (`en`, `id`) | Bahasa aktif saat mengirim |
| ip_hash | char(64) | NOT NULL | HMAC-SHA256(IP, kunci rahasia server), **bukan** IP mentah |
| user_agent | varchar(255) | NULL | Dipotong 255 karakter |
| status | varchar(16) | NOT NULL, default `new`, CHECK in (`new`, `replied`, `scheduled`, `archived`) | Alur FR-17 |
| internal_notes | text | NULL | Catatan internal admin, tidak pernah publik |
| created_at, updated_at | timestamptz | NOT NULL | `created_at` = timestamp pengiriman (FR-14) |
| deleted_at | timestamptz | NULL | Soft delete |

Field honeypot **tidak disimpan**. IP memakai HMAC dengan kunci rahasia, karena hash SHA-256 biasa mudah ditebak ulang (ruang alamat IPv4 kecil).

### 3.6 `site_settings`

| Kolom | Tipe | Constraint | Keterangan |
|-------|------|------------|------------|
| id | bigint | PK, identity | |
| key | varchar(64) | NOT NULL, UNIQUE | Kunci pengaturan |
| value | jsonb | NOT NULL | Nilai terstruktur |
| updated_at | timestamptz | NOT NULL | |

Kunci awal:

```jsonc
// key = "cv"
{
  "en": { "url": "https://.../cv-en-v3.pdf", "version": "3", "updated_at": "2026-12-20" },
  "id": { "url": "https://.../cv-id-v3.pdf", "version": "3", "updated_at": "2026-12-20" }
}

// key = "profile"
{
  "availability": "open",          // open, limited, atau closed (label diterjemahkan di frontend)
  "github_url": "...",
  "linkedin_url": "...",
  "contact_email": "..."
}
```

Nama berkas CV diberi versi (`cv-en-v3.pdf`) agar cache CDN tidak menyajikan berkas lama.

### 3.7 Indeks

| Tabel | Indeks | Tujuan |
|-------|--------|--------|
| projects | `(status, domain, sort_order)` parsial `WHERE deleted_at IS NULL` | Katalog + filter domain |
| projects | UNIQUE `(slug)` | Lookup detail |
| project_translations, note_translations | UNIQUE `(parent_id, locale)` | Integritas terjemahan |
| inquiries | `(status, created_at DESC)`, `(category)`, `(project_id)` | Daftar & filter admin |
| inquiries | `(ip_hash, created_at)` | Audit anti-spam |

---

## 4. Aturan visibilitas konten publik

| Status proyek | Muncul di list publik | Detail publik | Field yang dikirim |
|---------------|-----------------------|---------------|--------------------|
| `draft` | Tidak | 404 `NOT_FOUND` | Hanya terlihat lewat `/admin` |
| `public` | Ya | 200 | Seluruh field, termasuk case study, `repo_url`, `demo_url` |
| `restricted` | Ya | 200 | `title`, `summary`, `restricted_summary`, `domain`, `tech_stack` (opsional). **Tidak** mengirim `context`, `architecture`, `tradeoffs`, `results`, `metrics`, `repo_url`, `demo_url` |

Penyaringan field dilakukan **di server** (API Resource), bukan di frontend, agar konten NDA tidak pernah sampai ke browser.

---

## 5. Konvensi API

### 5.1 Dasar

| Topik | Ketentuan |
|-------|-----------|
| Base path | `/api/v1`. Perubahan yang merusak kontrak menaikkan versi menjadi `/api/v2`. |
| Format | `Content-Type: application/json; charset=utf-8`. Waktu ISO 8601 UTC. Nama field `snake_case`. |
| Terjemahan | Respons membawa objek `translations` berisi semua bahasa yang tersedia (`en`, `id`). Frontend memilih bahasa aktif dan menerapkan fallback FR-06 (jika `id` kosong, tampilkan `en` dengan penanda). Toggle bahasa instan tanpa request baru (FR-04). |
| Envelope sukses | `{ "data": ..., "meta": { "request_id": "..." } }`. List admin menambah `meta.page`, `per_page`, `total`, `last_page`. |
| Envelope galat | `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": { "email": ["..."] } }, "meta": { "request_id": "..." } }` |
| Header respons | `X-Request-Id` (selalu), `Retry-After` (pada 429 dan 503). GET publik: `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` dan `ETag`. |
| Pesan galat | `message` berbahasa Inggris untuk developer; frontend menerjemahkan berdasarkan `error.code` dan `details` sesuai bahasa aktif (FR-13). |
| Paginasi | List publik tidak dipaginasi (maks. 10 proyek). List admin: `?page=1&per_page=20` (maks. 100). |

### 5.2 Kode status & kode galat

| Status | `error.code` | Kapan digunakan |
|--------|--------------|-----------------|
| 200 / 201 / 204 | — | Sukses / dibuat / sukses tanpa isi (DELETE, logout) |
| 401 | `UNAUTHENTICATED` | Belum login atau kredensial salah (pesan generik, NFR-05) |
| 403 | `FORBIDDEN` | Login tetapi tidak berhak (cadangan; saat ini hanya satu admin) |
| 404 | `NOT_FOUND` | Resource tidak ada, `draft` diakses publik, atau sudah soft-delete |
| 419 | `CSRF_MISMATCH` | Token CSRF tidak ada/kedaluwarsa; frontend memanggil ulang `/sanctum/csrf-cookie` |
| 422 | `VALIDATION_ERROR` | Validasi gagal; `details` berisi galat per field |
| 429 | `RATE_LIMITED` | Melebihi batas; header `Retry-After` dalam detik |
| 500 | `INTERNAL_ERROR` | Galat tak terduga; pesan generik, rincian hanya di log |
| 503 | `SERVICE_UNAVAILABLE` | Server atau database belum siap (mis. wake-up free tier); sertakan `Retry-After` |

### 5.3 Origin, cookie, dan CORS

**Risiko:** jika frontend di `*.vercel.app` dan API di domain lain (mis. `*.onrender.com`), cookie session menjadi cookie lintas situs. Safari (ITP) dan pemblokiran cookie pihak ketiga di browser lain dapat membuat login `/admin` gagal tanpa pesan galat yang jelas; `SameSite=None` tidak menyelesaikannya sepenuhnya.

| Opsi | Cara kerja | Catatan |
|------|------------|---------|
| **A. Proxy lewat Vercel (dipakai)** | Di `vercel.json`, rewrite `/api/v1/:path*` dan `/sanctum/:path*` ke host Laravel. Browser hanya melihat satu origin. | Cookie first-party, CORS tidak diperlukan, `SANCTUM_STATEFUL_DOMAINS` = domain frontend. Tetap gratis. Request pertama saat cold start tetap lambat. |
| B. Domain kustom, subdomain bersama | `app.domain.com` dan `api.domain.com`, `SESSION_DOMAIN=.domain.com`, `SameSite=Lax`. | Butuh membeli domain (bertentangan dengan target Rp 0). |
| C. Lintas situs murni | CORS ketat + `SameSite=None; Secure` + `supports_credentials`. | Paling rapuh di Safari; hanya untuk percobaan. |

Dokumen ini mengasumsikan **Opsi A**. Aturan CORS pada dokumen 03 tetap dipasang sebagai lapisan cadangan (origin frontend produksi dan `localhost`).

**Wajib:** karena Laravel berada di belakang proxy, konfigurasikan *trusted proxies* agar IP pengunjung asli terbaca; kalau tidak, rate limit dan `ip_hash` menganggap semua pengunjung satu IP.

### 5.4 Kontrak cold start untuk frontend

| Situasi | Perilaku frontend |
|---------|-------------------|
| GET publik (katalog, detail, settings) | Timeout 6 detik, lalu tampilkan snapshot JSON bawaan build dan ulangi di latar belakang (maks. 2 kali, jeda 2 dan 4 detik). |
| `POST /inquiries` | Setelah 2 detik tanpa respons tampilkan "Menghubungkan ke server API...". Ulangi hanya untuk kegagalan koneksi atau 503. Jangan anggap sukses sebelum menerima 201. |
| Login `/admin` | Sama seperti `POST /inquiries`; tombol dinonaktifkan selama request berjalan. |
| 429 | Tampilkan sisa waktu dari `Retry-After`; jangan ulangi otomatis. |

---

## 6. Daftar endpoint

### 6.1 Publik (tanpa autentikasi)

| Metode & path | Deskripsi | FR / NFR |
|---------------|-----------|----------|
| GET `/api/v1/health` | Cek ringan tanpa query berat: `{ "data": { "status": "ok", "time": "..." } }`. Dipakai uptime monitor dan pemanasan. | NFR-07 |
| GET `/api/v1/projects` | Proyek `public` + `restricted`. Query: `domain` (`software-engineering`, `data-science`, `control-systems`), `featured` (`1`). Urut `is_featured` desc, `sort_order` asc. Item hanya memuat `title` & `summary` per bahasa. | FR-07, FR-09 |
| GET `/api/v1/projects/{slug}` | Detail proyek mengikuti aturan visibilitas (bagian 4). Memuat terjemahan lengkap, `metrics`, `tech_stack`, tautan. | FR-08, FR-09 |
| GET `/api/v1/notes` | Daftar catatan `public`, urut `published_at` desc; memuat `title` & `excerpt`. | FR-01 |
| GET `/api/v1/notes/{slug}` | Detail catatan termasuk `body`. | FR-01 |
| GET `/api/v1/settings/public` | Isi `cv` dan `profile` dari `site_settings`. | FR-02 |
| POST `/api/v1/inquiries` | Kirim form kontak. Rate limit 5 pengiriman/jam/IP. Respons 201. | FR-12–FR-14, NFR-06 |

### 6.2 Autentikasi admin

| Metode & path | Deskripsi | FR / NFR |
|---------------|-----------|----------|
| GET `/sanctum/csrf-cookie` | Menetapkan cookie `XSRF-TOKEN`. Dipanggil sebelum login dan saat menerima 419. **Tidak** memakai prefix `/api/v1`. | NFR-04 |
| POST `/api/v1/admin/login` | Body `{ email, password }`. Batas 5 percobaan gagal / 15 menit per kombinasi IP + email. Berhasil: 200 `{ data: { id, name, email } }`. Gagal: 401 pesan generik. | FR-15, NFR-05 |
| POST `/api/v1/admin/logout` | Menghapus session. 204. | FR-15 |
| GET `/api/v1/admin/me` | Data admin saat ini (cek sesi). 401 jika belum login. | FR-15 |

### 6.3 Admin (semua dilindungi `auth:sanctum` dan CSRF)

| Metode & path | Deskripsi | FR / NFR |
|---------------|-----------|----------|
| GET `/api/v1/admin/projects` | Semua proyek termasuk `draft`. Query: `status`, `domain`, `trashed` (`only`). | FR-16 |
| POST `/api/v1/admin/projects` | Buat proyek beserta `translations` dalam satu request. 201. | FR-16 |
| GET `/api/v1/admin/projects/{id}` | Detail lengkap untuk editor (tanpa penyaringan `restricted`). | FR-16 |
| PUT `/api/v1/admin/projects/{id}` | Ubah proyek dan terjemahan (upsert per `locale`). | FR-16 |
| PATCH `/api/v1/admin/projects/{id}/status` | Body `{ status }`. Mengisi `published_at` saat pertama kali keluar dari `draft`. | FR-09, FR-16 |
| PUT `/api/v1/admin/projects/reorder` | Body `{ items: [{ id, sort_order, is_featured }] }` dalam satu transaksi. Daftarkan route ini **sebelum** `/{id}`. | FR-16 |
| DELETE `/api/v1/admin/projects/{id}` | Soft delete. 204. | FR-16 |
| POST `/api/v1/admin/projects/{id}/restore` | Memulihkan proyek yang di-soft-delete. | FR-16 |
| `/api/v1/admin/notes` (GET, POST), `/{id}` (GET, PUT, DELETE), `/{id}/status` (PATCH), `/{id}/restore` (POST) | Pola identik dengan proyek, tanpa `reorder` dan tanpa status `restricted`. | FR-16 |
| GET `/api/v1/admin/inquiries` | Query: `category`, `status`, `q` (nama/email), `page`, `per_page`. Urut `created_at` desc. | FR-17 |
| GET `/api/v1/admin/inquiries/{id}` | Detail inquiry beserta ringkasan proyek terkait. | FR-17 |
| PATCH `/api/v1/admin/inquiries/{id}` | Body `{ status?, internal_notes? }`. Status valid: `new`, `replied`, `scheduled`, `archived` (urutan alur hanya anjuran UI; API menerima perpindahan apa pun). | FR-17 |
| DELETE `/api/v1/admin/inquiries/{id}` | Soft delete. 204. | FR-17 |
| GET `/api/v1/admin/settings` dan PUT `/api/v1/admin/settings/{key}` | Baca semua pengaturan / ubah satu kunci (`cv`, `profile`). URL CV adalah tautan ke berkas di storage; v1.0 **tidak** punya endpoint unggah. | FR-02 |
| GET `/api/v1/admin/export/{resource}?format=json` atau `format=csv` | `resource`: `projects`, `notes`, `inquiries`, `settings`. CSV hanya untuk `inquiries`. Untuk backup manual mingguan. | NFR-07 |

---

## 7. Aturan validasi

### 7.1 `POST /api/v1/inquiries`

| Field | Aturan |
|-------|--------|
| name | Wajib, string 2–100 karakter, tag HTML dibuang. |
| email | Wajib, format email valid, maks. 255 karakter. |
| category | Wajib, salah satu dari `hiring`, `freelance`, `nda`. |
| message | Wajib, 10–2000 karakter, tag HTML dibuang. |
| budget_range | Opsional, maks. 100 karakter; hanya diterima jika `category` = `freelance`, selain itu diabaikan. |
| project_slug | Opsional; harus milik proyek berstatus `public` atau `restricted`. Disimpan sebagai `project_id`. |
| locale | Wajib, `en` atau `id`. |
| website (honeypot) | Harus kosong. Jika terisi, server membalas 201 seolah berhasil **tetapi tidak menyimpan apa pun**. |
| Duplikat | Kombinasi `email` + `message` yang sama dalam 10 menit tidak disimpan ulang; tetap dibalas 201 (aman dari klik ganda dan retry). |

### 7.2 Admin: proyek

| Aturan | Detail |
|--------|--------|
| Slug | Wajib saat membuat, unik (termasuk yang di-soft-delete), format kebab-case. Mengubah slug proyek `public` mengubah URL; UI harus memberi peringatan. |
| Terjemahan `en` | Wajib (bahasa utama, FR-06): `title` dan `summary`. |
| Terjemahan `id` | Opsional. Jika ada, `title` dan `summary` wajib. |
| Status `public` | Terjemahan `en` harus punya `context`, `architecture`, `tradeoffs`, `results` terisi. |
| Status `restricted` | Terjemahan `en` harus punya `restricted_summary` terisi. |
| URL | `repo_url`, `demo_url`, `cover_image_url` harus berskema `https`. |
| tech_stack | Array string, maks. 20 item, tiap item maks. 40 karakter. |

### 7.3 Admin: catatan teknis (`notes`, tambahan Addendum v1.1)

| Aturan | Detail |
|--------|--------|
| Slug | Wajib saat membuat, unik (termasuk yang di-soft-delete), format kebab-case. Mengubah slug catatan `public` memunculkan peringatan perubahan URL di UI. |
| Status | Hanya `draft` atau `public`. `published_at` diisi otomatis saat pertama kali keluar dari `draft`. |
| Terjemahan `en` | Wajib (bahasa utama, FR-06): `title`, `excerpt`, dan `body` wajib terisi. |
| Terjemahan `id` | Opsional. Jika ada, `title`, `excerpt`, dan `body` wajib terisi. |
| Tags | Array string opsional (default `[]`), maks. 10 item, tiap item maks. 40 karakter. |

> Kebijakan retensi inquiry (maks. 12 bulan) ditetapkan di [data-retention.md](./data-retention.md). Keputusan D1–D4 (prerender + deploy hook, URL `/en`/`/id`, bot Telegram, `*.vercel.app` via `SITE_URL`) dicatat di [decisions.md](./decisions.md).

---

## 8. Contoh permintaan & respons

### 8.1 `GET /api/v1/projects?domain=data-science`

```json
{
  "data": [
    {
      "id": 12,
      "slug": "contoh-model-prediksi",
      "domain": "data-science",
      "status": "public",
      "is_featured": true,
      "year": 2026,
      "tech_stack": ["Python", "scikit-learn", "FastAPI"],
      "cover_image_url": null,
      "translations": {
        "en": { "title": "Sample Prediction Model", "summary": "..." },
        "id": { "title": "Contoh Model Prediksi", "summary": "..." }
      }
    }
  ],
  "meta": { "request_id": "9f1c2b7e-3a44-4d0e-8f19-0c7d5e2a1b66" }
}
```

### 8.2 `GET /api/v1/projects/{slug}` (status `restricted`)

```json
{
  "data": {
    "id": 15,
    "slug": "sistem-kontrol-klien-a",
    "domain": "control-systems",
    "status": "restricted",
    "tech_stack": ["MATLAB", "Python"],
    "translations": {
      "en": {
        "title": "Process Control Optimisation (Client under NDA)",
        "summary": "...",
        "restricted_summary": "..."
      }
    }
  },
  "meta": { "request_id": "..." }
}
```

Field `context`, `architecture`, `tradeoffs`, `results`, `metrics`, `repo_url`, `demo_url` **tidak dikirim**.

### 8.3 `POST /api/v1/inquiries`

Request:

```json
{
  "name": "Rina Putri",
  "email": "rina@example.com",
  "category": "nda",
  "message": "Saya ingin menjadwalkan NDA walkthrough proyek ini.",
  "project_slug": "sistem-kontrol-klien-a",
  "locale": "id",
  "website": ""
}
```

201 Created:

```json
{ "data": { "received": true }, "meta": { "request_id": "..." } }
```

422 Unprocessable Entity:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The given data was invalid.",
    "details": { "email": ["The email field must be a valid email address."] }
  },
  "meta": { "request_id": "..." }
}
```

429 Too Many Requests (header `Retry-After: 2400`):

```json
{
  "error": { "code": "RATE_LIMITED", "message": "Too many requests." },
  "meta": { "request_id": "..." }
}
```

### 8.4 Login dan update proyek (admin)

```
GET  /sanctum/csrf-cookie                  -> 204, Set-Cookie: XSRF-TOKEN=...
POST /api/v1/admin/login  { "email": "...", "password": "..." }
     200 { "data": { "id": 1, "name": "...", "email": "..." }, "meta": {...} }
     401 { "error": { "code": "UNAUTHENTICATED", "message": "Invalid credentials." }, ... }
```

`PUT /api/v1/admin/projects/12` (kirim header `X-XSRF-TOKEN` dari cookie):

```json
{
  "slug": "contoh-model-prediksi",
  "domain": "data-science",
  "status": "public",
  "is_featured": true,
  "sort_order": 1,
  "tech_stack": ["Python", "FastAPI"],
  "repo_url": "https://github.com/...",
  "demo_url": null,
  "translations": {
    "en": {
      "title": "...", "summary": "...",
      "context": "...", "architecture": "...", "tradeoffs": "...", "results": "...",
      "metrics": [{ "label": "F1-score", "value": "0.91" }]
    },
    "id": { "title": "...", "summary": "..." }
  }
}
```

---

## 9. Catatan implementasi Laravel

| Topik | Panduan |
|-------|---------|
| Urutan migrasi | 1) `users`, `sessions`, `cache` → 2) `projects` → 3) `project_translations` → 4) `notes` → 5) `note_translations` → 6) `inquiries` → 7) `site_settings` + seeder admin & pengaturan awal. |
| Lingkungan container | `SESSION_DRIVER=database`, `CACHE_STORE=database`, `LOG_CHANNEL=stderr`, `SESSION_SECURE_COOKIE=true`, `DB_SSLMODE=require`. Jangan menyimpan berkas di disk lokal. |
| Rate limiter | Didefinisikan di `RateLimiter::for()`: `inquiries` = 5 per jam per `ip_hash`; `admin-login` = 5 per 15 menit per IP + email. Memakai cache database, jadi bertahan antar restart. |
| Lapisan kode | Form Request untuk validasi (bagian 7); API Resource untuk membentuk respons (termasuk aturan `restricted`); Policy tidak diperlukan (single-admin). |
| Middleware global | Pemberi `X-Request-Id` (masuk ke konteks log), pemaksa respons JSON, exception handler yang memetakan galat ke envelope `error`. |
| Logging (NFR-12) | Log terstruktur JSON berisi `request_id`, rute, status. **Jangan** mencatat password, token, isi `message`, atau email mentah. |
| Database free tier | Neon dapat menidurkan compute saat idle sehingga ada jeda tambahan di atas cold start container. `/health` sebaiknya hanya menjalankan `SELECT 1` ringan pada pemeriksaan terjadwal, bukan setiap request publik. |
| Pengujian | Feature test untuk: aturan visibilitas `restricted`, rate limit login & inquiry, honeypot, validasi bersyarat status, soft delete + restore. |

---

## 10. Traceability & peta jalan

| Kebutuhan | Dipenuhi oleh |
|-----------|---------------|
| FR-04, FR-06 | Objek `translations` di semua respons + fallback di frontend |
| FR-07, FR-08, FR-09 | `GET /projects`, `GET /projects/{slug}`, aturan visibilitas bagian 4 |
| FR-02 | `GET /settings/public`, tabel `site_settings` |
| FR-12, FR-13, FR-14 | `POST /inquiries`, tabel `inquiries`, honeypot, rate limit |
| FR-15, NFR-04, NFR-05 | Sanctum SPA + `/admin/login` dengan throttle |
| FR-16, FR-17 | Grup `/admin/projects`, `/admin/notes`, `/admin/inquiries` |
| NFR-03 | Header cache pada GET publik + snapshot statis di frontend |
| NFR-07 | `GET /admin/export/{resource}` |
| NFR-12 | `X-Request-Id` + log terstruktur |

| Urutan | Dokumen | Status |
|--------|---------|--------|
| 01 | Functional Requirements (FRD) | Selesai (v1.0) |
| 02 | Non-Functional Requirements (NFR) | Selesai (v1.0) |
| 03 | Tech Stack & System Design | Selesai (v1.0) |
| 04 | Database Schema & API Contract | Selesai (v1.0 + Addendum v1.1) |
| 05 | Rencana Implementasi & Backlog | Selesai (Draft kerja Fase 0–9) |
