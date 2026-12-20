# Inventaris Konten Portofolio

**Tugas:** `P0-T09` (berjalan paralel sampai `P9-T01`) • **Ref:** FR-02, FR-03, FR-07, FR-08, FR-09  
**Status:** Template siap diisi pemilik. **Jangan mengarang proyek, angka, atau riwayat pribadi.** Semua kolom bertanda `TODO(owner)` harus dilengkapi pemilik sebelum peluncuran v1.0.

---

## 1. Profil, Bio & Aset Utama (`FR-02`, `site_settings`)

| Item | Status | Nilai / Path |
|------|--------|--------------|
| Nama lengkap / nama brand logo (2 kata, kata pertama berwarna `#F0587A`) | `TODO(owner)` | |
| Status ketersediaan (`open` / `limited` / `closed`) | `TODO(owner)` | |
| Positioning statement (1 kalimat, EN) | `TODO(owner)` | |
| Positioning statement (1 kalimat, ID) | `TODO(owner)` | |
| Sub-judul hero (1–2 kalimat, EN) | `TODO(owner)` | |
| Sub-judul hero (1–2 kalimat, ID) | `TODO(owner)` | |
| Foto profil (direkomendasikan WebP/JPG rasio ~1:1 atau 4:5, di `portfolio-web/public/images/`) | `TODO(owner)` | |
| CV PDF versi EN (`portfolio-web/public/cv/cv-en-v1.pdf`) | `TODO(owner)` | |
| CV PDF versi ID (`portfolio-web/public/cv/cv-id-v1.pdf`) | `TODO(owner)` | |
| GitHub URL | `TODO(owner)` | |
| LinkedIn URL | `TODO(owner)` | |
| Email kontak publik | `TODO(owner)` | |
| Perkiraan waktu balasan (mis. "dalam 1–2 hari kerja") | `TODO(owner)` | |

---

## 2. Keahlian per Domain (Wireframe Beranda)

| Domain | Daftar skill/tool utama (`TODO(owner)`) |
|--------|-----------------------------------------|
| Software Engineering | |
| Data Science / ML | |
| Control Systems | |

---

## 3. Pengalaman Kerja & Pendidikan (`FR-03`)

Konten ini disimpan di berkas i18n frontend (`src/lib/i18n/locales/en.json` & `id.json`), tidak di database.

### Pengalaman kerja

| Urutan | Peran & Perusahaan | Tahun | Dampak 1 baris (EN) | Dampak 1 baris (ID) | Status |
|--------|--------------------|-------|---------------------|---------------------|--------|
| 1 | `TODO(owner)` | | | | Belum diisi |
| 2 | `TODO(owner)` | | | | Belum diisi |
| 3 | `TODO(owner)` *(opsional)* | | | | Belum diisi |

### Pendidikan

| Gelar & Jurusan | Universitas & Tahun | Kaitan ke Software Engineering & Data Science (EN) | Kaitan (ID) | Status |
|-----------------|---------------------|---------------------------------------------------|-------------|--------|
| S1 Teknik Elektro — Sistem Kontrol | `TODO(owner)` | `TODO(owner)` | `TODO(owner)` | Belum diisi |

---

## 4. Katalog Proyek Kurasi (`FR-07`, `FR-08`, `FR-09`)

Target v1.0: **4–8 proyek** (batas atas asumsi API: 10 proyek). Minimal 3 proyek `is_featured = true` untuk beranda (usulan wireframe: 1 per domain).

**Domain valid:** `software-engineering`, `data-science`, `control-systems`  
**Status valid:** `draft`, `public`, `restricted`

| No | Slug (kebab-case) | Domain | Status | Featured | Tahun | Tech stack | Repo / Demo URL (khusus `public`) | Cover image | Status EN / ID |
|----|-------------------|--------|--------|----------|-------|------------|-----------------------------------|-------------|----------------|
| 1 | `TODO(owner)` | `software-engineering` | | Ya | | | | | Belum diisi |
| 2 | `TODO(owner)` | `data-science` | | Ya | | | | | Belum diisi |
| 3 | `TODO(owner)` | `control-systems` | | Ya | | | | | Belum diisi |
| 4 | `TODO(owner)` | | | Tidak | | | | | Belum diisi |
| 5 | `TODO(owner)` *(opsional)* | | | Tidak | | | | | Belum diisi |
| 6 | `TODO(owner)` *(opsional)* | | | Tidak | | | | | Belum diisi |
| 7 | `TODO(owner)` *(opsional)* | | | Tidak | | | | | Belum diisi |
| 8 | `TODO(owner)` *(opsional)* | | | Tidak | | | | | Belum diisi |

### Template Detail per Proyek (salin untuk tiap proyek)

```markdown
### [No] <slug>
- Domain: software-engineering | data-science | control-systems
- Status: public | restricted | draft
- Tahun: YYYY
- Featured: ya | tidak
- Tech stack: [...]
- Cover image: /images/... (https URL atau path CDN)
- Repo URL (hanya public, https):
- Demo URL (hanya public, https):

#### EN (wajib — bahasa utama)
- Title (<= 160):
- Summary (<= 400):
- Jika `restricted`: Restricted summary (anonim, tanpa nama klien/metrik sensitif):
- Jika `public`:
  - Context & Problem:
  - Architecture / Technical Decisions:
  - Trade-offs:
  - Results / Metrics (narasi):
  - Metrics JSON: `[{ "label": "...", "value": "..." }]`  (harus angka nyata!)

#### ID (opsional; fallback otomatis ke EN bila kosong)
- Title (<= 160):
- Summary (<= 400):
- Jika `restricted`: Restricted summary:
- Jika `public`:
  - Context & Problem:
  - Architecture / Technical Decisions:
  - Trade-offs:
  - Results / Metrics (narasi):
  - Metrics JSON: `[{ "label": "...", "value": "..." }]`
```

---

## 5. Catatan Teknis Awal (`FR-01`, target 1–3 catatan)

| No | Slug (kebab-case) | Status (`draft`/`public`) | Tags | Judul (EN) | Judul (ID, opsional) | Kesiapan |
|----|-------------------|---------------------------|------|------------|----------------------|----------|
| 1 | `TODO(owner)` | `draft` | | | | Belum diisi |
| 2 | `TODO(owner)` *(opsional)* | `draft` | | | | Belum diisi |
| 3 | `TODO(owner)` *(opsional)* | `draft` | | | | Belum diisi |

> Aturan validasi `notes`: terjemahan `en` wajib memiliki `title`, `excerpt`, dan `body` (Markdown). Lihat [addendum-v1.1.md](./addendum-v1.1.md) §5.
