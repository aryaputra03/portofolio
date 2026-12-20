# Design Tokens — Referensi Visual Portofolio v1.0

Diekstrak langsung dari bundel wireframe [Wireframe Portofolio v1.0.html](./html/Wireframe%20Portofolio%20v1.0.html) dan lampiran [05_IMPLEMENTATION_ROADMAP.md](../docs/05_IMPLEMENTATION_ROADMAP.md). Digunakan pada Fase 4 (`P4-T02`).

> **Catatan:** Tema bersifat gelap (*dark-only*) pada v1.0. Halaman `/admin`, `/notes`, `/privacy`, `404`, dan tata letak mobile (360 px) belum ada di wireframe — gunakan token dan pola komponen yang sama.

---

## 1. Palet Warna

| Token | Hex | Penggunaan |
|-------|-----|------------|
| `--bg-page` | `#100E17` | Latar utama halaman |
| `--bg-surface` | `#1A1827` | Permukaan kartu & box (`.b`) |
| `--bg-surface-alt` | `#221F36` | Chip (`.chip`) & placeholder (`.ph`) |
| `--bg-input` | `#14121C` | Input, select, textarea |
| `--bg-tag` | `#2A2450` | Latar tag/label domain (`.t`) |
| `--border-subtle` | `#25223A` | Garis pemisah section & navbar |
| `--border-card` | `#2A2740` | Border kartu (`.b`) |
| `--border-control` | `#3A3660` | Border chip & input |
| `--border-placeholder` | `#4A4570` | Border putus-putus placeholder (`.ph`) |
| `--border-secondary-btn` | `#7C63FF` | Outline tombol sekunder (`.btn`) |
| `--text-primary` | `#EDEBF5` | Teks isi & label |
| `--text-nav` | `#CFCBE3` | Tautan navigasi & teks chip |
| `--text-muted` | `#A7A3B8` | Teks sekunder / keterangan (`.m`) |
| `--text-tag` | `#B9ABFF` | Teks tag (`.t`) |
| `--text-accent` | `#9C8CFF` | Tautan & aksen teks |
| `--brand-rose` | `#F0587A` | Kata pertama logo (`Playfair Display`) & awal gradien teks |
| `--brand-violet` | `#8F7BFF` | Akhir gradien teks sorotan |
| `--grad-start` | `#CF3358` | Awal gradien primer (tombol, ikon `h2`, blob foto, kartu unggulan 1) |
| `--grad-end` | `#5B3DF0` | Akhir gradien primer |

### Gradien

- **Tombol primer (`.btn.p`):** `linear-gradient(90deg, #CF3358, #5B3DF0)`
- **Ikon judul `h2::before` & blob foto profil:** `linear-gradient(135deg, #CF3358, #5B3DF0)`
- **Kartu proyek unggulan pertama (`.hl`):** `linear-gradient(160deg, #CF3358, #5B3DF0)`
- **Teks sorotan (`.gt`):** `linear-gradient(90deg, #F0587A, #8F7BFF)` dengan `background-clip: text`

---

## 2. Tipografi

| Peran | Font Family | Weight | Ukuran (Wireframe 1280 px) |
|-------|-------------|--------|----------------------------|
| Isi & judul | `'Spline Sans', system-ui, sans-serif` | 400, 500, 600, 700 | Body `14px` / `1.5`, `h1` hero `38px` (`1.15`), `h1` detail `34px`, `h2` `22px`, `h3` `16px`, nav `13px`, chip `12px`, tag `11px` |
| Logo saja | `'Playfair Display', Georgia, serif` | 600 | `22px` (kata pertama berwarna `#F0587A`, sisanya `#fff`) |

---

## 3. Tata Letak, Spasi & Radius

| Elemen | Nilai |
|--------|-------|
| Lebar maksimum container (`.w`) | `1180px`, padding horizontal `32px` (sesuaikan untuk mobile 360 px di `P5-T07`) |
| Padding section (`.sec`) | Vertikal `40px`, border bawah `1px solid #25223A` |
| Navbar (`.nav`) | Flex gap `26px`, padding vertikal `18px`, border bawah `1px solid #25223A` |
| Radius kartu & placeholder | `10px` |
| Radius tombol & input | `6px` |
| Radius chip | `12px` |
| Radius tag & ikon `h2` | `4px` (tag), `5px` (ikon `h2`, ukuran `18×18px`) |
| Foto profil blob | `border-radius: 48% 52% 44% 56% / 52% 44% 56% 48%` |
| Padding tombol (`.btn`) | `10px 20px`, border `1.5px` |
| Padding kartu (`.b`) | `18px` |
| Padding input | `10px`, border `1.5px` |
| Grid default (`.g`) | Gap `16px` (`repeat(3, 1fr)` untuk proyek unggulan/katalog/keahlian/metrik) |

---

## 4. Ciri Khas & Varian Kartu

- Kotak gradien kecil (`18×18px`, radius `5px`) di depan setiap judul `h2`.
- Foto profil di Hero berbentuk blob bergradien `#CF3358 → #5B3DF0`.
- Kartu proyek unggulan **pertama** memakai latar gradien penuh (`160deg`) dengan teks & placeholder putih (`rgba(255,255,255,.14)`).
- Kartu berstatus `restricted` memakai **border putus-putus (`dashed`)** dan tombol *Request NDA walkthrough* tanpa detail sensitif.
- Kartu tanpa terjemahan `id` menampilkan chip kecil `EN` (FR-06).

---

## 5. Verifikasi Kontras WCAG 2.1 AA (Teks Normal ≥ 4,5:1)

Dihitung dengan rumus luminance relatif WCAG:

| Pasangan | Rasio | Status |
|----------|-------|--------|
| `#EDEBF5` di atas `#100E17` | `16.23:1` | Lulus (AAA) |
| `#EDEBF5` di atas `#1A1827` | `14.79:1` | Lulus (AAA) |
| `#EDEBF5` di atas `#14121C` (input) | `15.71:1` | Lulus (AAA) |
| `#CFCBE3` di atas `#100E17` (nav) | `12.13:1` | Lulus (AAA) |
| `#CFCBE3` di atas `#221F36` (chip) | `10.10:1` | Lulus (AAA) |
| `#A7A3B8` di atas `#100E17` (muted) | `7.81:1` | Lulus (AAA) |
| `#A7A3B8` di atas `#1A1827` (muted di kartu) | `7.12:1` | Lulus (AAA) |
| `#A7A3B8` di atas `#221F36` (placeholder) | `6.51:1` | Lulus (AA+) |
| `#B9ABFF` di atas `#2A2450` (tag) | `7.04:1` | Lulus (AAA) |
| `#9C8CFF` di atas `#100E17` (tautan) | `6.93:1` | Lulus (AA+) |
| `#9C8CFF` di atas `#1A1827` (tautan di kartu) | `6.32:1` | Lulus (AA+) |
| `#F0587A` di atas `#100E17` (logo) | `5.82:1` | Lulus (AA) |
| `#8F7BFF` di atas `#100E17` (ujung `.gt`) | `5.87:1` | Lulus (AA) |
| `#7C63FF` di atas `#100E17` (border `.btn`) | `4.64:1` | Lulus (AA) |
| `#FFFFFF` di atas `#CF3358` (awal gradien) | `4.92:1` | Lulus (AA) |
| `#FFFFFF` di atas `#9538A4` (tengah gradien) | `6.21:1` | Lulus (AA+) |
| `#FFFFFF` di atas `#5B3DF0` (akhir gradien) | `6.23:1` | Lulus (AA+) |

> **Catatan:** Pada kartu unggulan pertama (`.hl`), tetap cek rasio kontras tag `.t` (`#B9ABFF` di `#2A2450`), chip, dan placeholder semi-transparan di atas gradien menggunakan axe/Lighthouse pada `P8-T03`.
