# Runbook Konten & Peluncuran v1.0 (Fase 9)

**Tugas:** `P9-T01`–`P9-T08` • **Ref:** FR-02, FR-03, FR-08, NFR-04, NFR-09  
**Tanggal:** 24 Desember 2026  
**Status:** Menunggu input konten asli, berkas CV/foto, akun cloud, dan kredensial produksi dari pemilik (`TODO(owner)`). **Jangan membuat tag `v1.0.0` atau mengklaim peluncuran selesai sebelum seluruh item di bawah lulus.**

---

## 1. Blokir yang Membutuhkan Input Pemilik (`P9-T01`, `P9-T02`, `P0-T07`–`P0-T09`)

### A. Berkas Aset yang Belum Ada di `portfolio-web/public/`
- [ ] `portfolio-web/public/cv/cv-en-v1.pdf` (`P9-T02`)
- [ ] `portfolio-web/public/cv/cv-id-v1.pdf` (`P9-T02`)
- [ ] Foto profil (mis. `portfolio-web/public/images/profile.webp`, rasio ~1:1 atau 4:5) — setelah diunggah, ganti blob placeholder di `portfolio-web/src/features/home/Hero.tsx` dengan `<img src="/images/profile.webp" ... />`
- [ ] Cover image proyek publik (opsional, di `portfolio-web/public/images/` atau URL `https://`)

### B. Placeholder Teks di `portfolio-web` yang Harus Diganti
| Berkas | Baris | Item |
|--------|-------|------|
| `src/lib/i18n/locales/en.json` & `id.json` | 2–5 | `brand.first`, `brand.second` (nama brand 2 kata) |
| `src/lib/i18n/locales/en.json` & `id.json` | 20 | `footer.copyright` (`© Owner Name (TODO)`) |
| `src/lib/i18n/locales/en.json` & `id.json` | 81 | `home.photoPlaceholder` (setelah foto profil dipasang) |
| `src/lib/i18n/locales/en.json` & `id.json` | 93, 98 | `home.experience[].role`, `period`, `impact` |
| `src/lib/i18n/locales/en.json` & `id.json` | 105 | `home.education.institution` (universitas & tahun lulus) |
| `src/lib/i18n/locales/en.json` & `id.json` | 182–183 | `contact.directEmailFallback`, `contact.responseTime` |
| `src/lib/i18n/locales/en.json` & `id.json` | 208, 229, 242 | `privacy.updatedLabel` (tanggal rilis), nama penyedia final (Render/Koyeb, Neon/Supabase), email kontak publik |
| `src/data/snapshot.seed.json` | 16–56 | Proyek `[PLACEHOLDER]` (opsional perbarui setelah API produksi live & `SNAPSHOT_API_URL` aktif saat build) |
| `vercel.json` | 6, 10 | Ganti `YOUR_BACKEND_HOST_HERE` dengan host API produksi (`P4-T09`) |

*(Catatan: `format.ts:38`, `meta.ts:77`, dan `ContactPage.tsx:21` mengandung pengecekan guard string `TODO-owner` — boleh tetap atau dihapus setelah data asli masuk.)*

### C. Konten Database (Diisi lewat `/admin`, **bukan** hardcode)
- [ ] **4–8 proyek** EN/ID (`P9-T01`, minimal 3 `is_featured = true`, angka hasil nyata, tautan `https://` hanya untuk proyek `public`, ringkasan anonim saja untuk `restricted`). Hapus/arsipkan 3 proyek `[PLACEHOLDER]` dari `SampleProjectSeeder` (`SampleProjectSeeder` otomatis dilewati saat `APP_ENV=production`).
- [ ] **1–3 catatan teknis** (`public`, terjemahan `en` wajib `title`, `excerpt`, `body` Markdown).
- [ ] **`site_settings`** di `/admin/settings`:
  - `cv`: URL berversi `https://<SITE_URL>/cv/cv-en-v1.pdf` dan `cv-id-v1.pdf`, `version`, `updated_at`
  - `profile`: `availability`, `github_url`, `linkedin_url`, `contact_email` (ganti default `TODO-owner` dari `SiteSettingSeeder.php:37-39`)

---

## 2. Profil Eksternal (`P9-T03`)
- [ ] Rapikan profil GitHub (pin repo terbaik, README jelas, tautkan URL situs produksi).
- [ ] Selaraskan headline & ringkasan LinkedIn dengan positioning portofolio.

---

## 3. Konfigurasi Produksi & Deploy (`P0-T07`, `P1-T10`, `P4-T09`, `P9-T04`, `P9-T05`)

### A. Buat Secret Baru (jalankan lokal, jangan pernah commit)
```bash
# 1. APP_KEY Laravel
php portfolio-api/artisan key:generate --show

# 2. PORTFOLIO_IP_HASH_KEY (64 hex chars)
openssl rand -hex 32
```

### B. Variabel Lingkungan `portfolio-api` (Render / Koyeb)
| Variabel | Nilai Produksi |
|----------|----------------|
| `APP_ENV` | `production` |
| `APP_DEBUG` | `false` |
| `APP_KEY` | Hasil `key:generate --show` (baru, bukan dev) |
| `APP_URL` | `https://<BACKEND_HOST>` |
| `SITE_URL` | `https://<FRONTEND_DOMAIN>` (sesuai D4; contoh `https://xxx.vercel.app`) |
| `CORS_ALLOWED_ORIGINS` | `https://<FRONTEND_DOMAIN>` |
| `SANCTUM_STATEFUL_DOMAINS` | `<FRONTEND_DOMAIN>` |
| `TRUSTED_PROXIES` | `*` *(hanya jika container tertutup di belakang proxy tepercaya)* atau CIDR proxy |
| `DB_CONNECTION` | `pgsql` |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Kredensial Neon / Supabase |
| `DB_SSLMODE` | `require` |
| `SESSION_DRIVER`, `CACHE_STORE` | `database` |
| `SESSION_SECURE_COOKIE`, `SESSION_HTTP_ONLY` | `true` |
| `SESSION_SAME_SITE` | `lax` |
| `LOG_CHANNEL` | `stderr` |
| `PORTFOLIO_IP_HASH_KEY` | Hasil `openssl rand -hex 32` |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Password kuat baru khusus produksi |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Dari `@BotFather` & chat ID pemilik (D3) |
| `VERCEL_DEPLOY_HOOK_URL` | Deploy hook dari Vercel Project Settings → Git → Deploy Hooks (D1) |

Langkah deploy backend:
1. Push repo `portfolio-api` ke GitHub (`origin`), sambungkan ke Render/Koyeb (Dockerfile).
2. Pastikan `docker build` berhasil di runner cloud (belum teruji lokal karena CLI `docker` tidak terpasang).
3. Jalankan `php artisan migrate --seed --force` (otomatis melewati `SampleProjectSeeder` karena `APP_ENV=production`).
4. Verifikasi `GET https://<BACKEND_HOST>/api/v1/health` mengembalikan `200 OK` dan catat waktu cold start container + DB di `docs/decisions.md`.
5. Pasang monitor UptimeRobot ke `https://<BACKEND_HOST>/api/v1/health` (`P8-T06`).

### C. Variabel Lingkungan `portfolio-web` (Vercel Hobby)
1. Perbarui `portfolio-web/vercel.json` (`YOUR_BACKEND_HOST_HERE` → `<BACKEND_HOST>`).
2. Set environment variables di Vercel:
   - `SITE_URL=https://<FRONTEND_DOMAIN>`
   - `VITE_SITE_URL=https://<FRONTEND_DOMAIN>`
   - `VITE_API_BASE_URL=` *(kosongkan agar pakai proxy same-origin Vercel Opsi A)*
   - `SNAPSHOT_API_URL=https://<BACKEND_HOST>`
3. Push repo `portfolio-web` ke GitHub, hubungkan ke Vercel, dan picu deploy.
4. Verifikasi `GET https://<FRONTEND_DOMAIN>/api/v1/health` melalui proxy Vercel mengembalikan `200 OK`.
5. Jika berpindah ke domain kustom (`P9-T05`): perbarui `SITE_URL`, `VITE_SITE_URL`, `CORS_ALLOWED_ORIGINS`, `SANCTUM_STATEFUL_DOMAINS`, atur redirect dari domain lama, dan rebuild.

---

## 4. Smoke Test Produksi (`P9-T06`, `P8-T09`)
- [ ] Kunjungi `/`, pastikan redirect ke `/en` atau `/id` sesuai preferensi bahasa.
- [ ] Periksa `/en`, `/id`, `/en/projects`, `/en/projects/<slug>`, `/en/notes`, `/en/lab`, `/en/contact`, `/en/privacy`, dan halaman 404.
- [ ] Uji unduh `/cv/cv-en-v1.pdf` dan `/cv/cv-id-v1.pdf`.
- [ ] Kirim form kontak uji → pastikan `201 Created`, notifikasi Telegram masuk, dan tidak ada PII di log container.
- [ ] Login `/admin/login` (termasuk uji Safari untuk cookie same-origin) → buat/publish proyek → pastikan deploy hook Vercel terpicu otomatis (debounce 60 detik) → verifikasi OG tag di HTML produksi.
- [ ] Jalankan LinkedIn Post Inspector & debugger X pada URL proyek `public` dan `restricted` (`P8-T09`).
- [ ] Uji ekspor JSON & CSV di `/admin/settings` dan hapus data inquiry uji (`P8-T06`).
- [ ] Jalankan Lighthouse CI / axe / matriks browser Playwright (`P8-T02`, `P8-T03`, `P8-T08`) pada URL produksi atau GitHub Actions.
- [ ] Perbarui `docs/nfr-evidence.md` dengan hasil produksi nyata.

---

## 5. Soft Launch & Rilis `v1.0.0` (`P9-T07`, `P9-T08`)
- [ ] Kirim situs ke 2–3 orang tepercaya untuk umpan balik (`P9-T07`); perbaiki kendala penghambat.
- [ ] Setelah **semua** item di atas lulus, buat tag rilis di kedua repo:

```bash
git -C portfolio-api tag -a v1.0.0 -m "Release v1.0.0"
git -C portfolio-web tag -a v1.0.0 -m "Release v1.0.0"
git -C portfolio-api push origin main --tags
git -C portfolio-web push origin main --tags
```

- [ ] Pasang tautan situs produksi di CV, LinkedIn, dan GitHub.
- [ ] Pantau analitik dan inbox inquiry selama 2 minggu pertama.
