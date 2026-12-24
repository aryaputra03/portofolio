# Design Tokens — Dark Bento + Swiss Grid (Redesain v1.1 via `uupm`)

Menggantikan tema dark violet-rose awal sesuai keputusan pemilik (`D8` di [decisions.md](../docs/decisions.md)). Dihasilkan dari panduan skill **`ui-ux-pro-max` (`uupm`)** dengan kombinasi gaya `Dark Mode (OLED)` + `Bento Box Grid` + `Minimalism & Swiss Style`.

> **Cakupan tahap 1:** Design System (`src/styles/index.css`, komponen UI dasar), `Header` / `LanguageToggle` / `Footer`, dan seluruh section **Beranda (`/`)**. Halaman lain (`/projects`, `/notes`, `/lab`, `/contact`, `/privacy`, `/admin`) otomatis mewarisi token warna, tipografi, dan komponen UI baru.

---

## 1. Palet Warna (WCAG 2.1 AA Terverifikasi)

| Token | Hex | Peran |
|-------|-----|-------|
| `--color-bg-page` | `#090B10` | Latar halaman utama |
| `--color-bg-surface` | `#10141D` | Permukaan kartu & bento tile |
| `--color-bg-surface-alt` | `#171C28` | Chip, segmented control aktif, placeholder |
| `--color-bg-input` | `#0D1017` | Input, select, textarea |
| `--color-bg-tag` | `#14233F` | Latar tag domain |
| `--color-border-subtle` | `#1D2332` | Garis pemisah section & navbar |
| `--color-border-card` | `#232B3D` | Border kartu |
| `--color-border-control` | `#303A52` | Border chip & kontrol |
| `--color-border-placeholder` | `#465371` | Border putus-putus (`restricted` / placeholder) |
| `--color-border-secondary-btn` | `#4D7CFE` | Aksen outline tombol/kartu highlight |
| `--color-text-primary` | `#F1F5F9` | Teks utama |
| `--color-text-nav` | `#CBD5E1` | Navigasi & chip |
| `--color-text-muted` | `#94A3B8` | Teks sekunder / keterangan |
| `--color-text-tag` | `#93C5FD` | Teks tag |
| `--color-text-accent` | `#7CA7FF` | Tautan & aksen teks |
| `--color-brand-cobalt` | `#2563EB` | Fill CTA primer (hover: `#1D4ED8`) |
| `--color-brand-signal` | `#34D399` | Indikator ketersediaan, nomor indeks, aksen sistem |
| `--color-brand-rose` | `#F87171` | Status galat / validasi / destruktif |

### Verifikasi Rasio Kontras

| Pasangan | Rasio | Status |
|----------|-------|--------|
| `#F1F5F9` di atas `#090B10` | `17.97:1` | AAA |
| `#F1F5F9` di atas `#10141D` | `16.82:1` | AAA |
| `#CBD5E1` di atas `#171C28` | `11.47:1` | AAA |
| `#94A3B8` di atas `#10141D` | `7.19:1` | AAA |
| `#94A3B8` di atas `#171C28` | `6.64:1` | AA+ |
| `#93C5FD` di atas `#14233F` | `8.68:1` | AAA |
| `#7CA7FF` di atas `#10141D` | `7.75:1` | AAA |
| `#34D399` di atas `#10141D` | `9.58:1` | AAA |
| `#F87171` di atas `#10141D` | `6.66:1` | AA+ |
| `#FFFFFF` di atas `#2563EB` (CTA primer) | `5.17:1` | AA |
| `#FFFFFF` di atas `#1D4ED8` (CTA hover) | `6.70:1` | AA+ |
| `#4D7CFE` di atas `#090B10` (border aksen) | `5.28:1` | AA |

---

## 2. Tipografi

| Peran | Font Family | Weight |
|-------|-------------|--------|
| Display & Heading (`--font-heading`) | `'Space Grotesk', system-ui, sans-serif` | 500, 600, 700 |
| Body & UI (`--font-sans`) | `'Archivo', system-ui, sans-serif` | 400, 500, 600, 700 |
| Tag, Indeks, Tanggal, Metrik (`--font-mono`) | `'JetBrains Mono', ui-monospace, monospace` | 400, 500, 600 |

- Body base: `15px` / `1.6` (`min-h-dvh`, `color-scheme: dark`).
- Heading memakai tracking `-0.02em` hingga `-0.03em` dan `text-wrap: balance`.
- Angka indeks (`01`, `02`, `03`), tahun, dan tanggal memakai `tabular-nums`.

---

## 3. Tata Letak Bento & Swiss Grid

- Container maksimum: `1200px` (`px-4 sm:px-8`).
- Header sticky translucent (`bg-bg-page/85 backdrop-blur-md z-40`), logo ikon SVG monoline + wordmark `Space Grotesk`, pill active nav, segmented toggle `EN | ID`.
- Hero: grid asimetris 12 kolom (`lg:col-span-7` + `lg:col-span-5`) di atas pola `.bg-swiss-grid` halus; sisi kanan memuat bingkai potret ber-corner-ticks + 3 tile disiplin (`SE`, `DS`, `CS`).
- Featured Projects: Bento grid 12 kolom (`md:col-span-7/lg:col-span-8` lead card, `md:col-span-5/lg:col-span-4` kartu kedua, `md:col-span-12` kartu ketiga horizontal dengan ikon kunci monoline untuk status `restricted`).
- Skills: 3 kartu Swiss dengan ikon SVG monoline + indeks `01`–`03`.
- Journey: grid 12 kolom (`7` linimasa vertikal pengalaman + `5` kartu jembatan pendidikan Kontrol → Software).
- Interaksi: hover lift halus (`translateY(-2px)`, 200ms) dan active press (`scale-[0.98]`, 150ms), sepenuhnya dinonaktifkan bila `prefers-reduced-motion: reduce`.
