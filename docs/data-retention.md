# Kebijakan Retensi Data Lead & Draf Halaman Privasi

**Tugas:** `P0-T06` • **Ref:** NFR-06, NFR-11, NFR-12  
**Tanggal:** 21 Desember 2026 • **Status:** Kebijakan 12 bulan disetujui pemilik; identitas/email kontak halaman privasi menunggu `TODO(owner)`.

---

## 1. Kebijakan Retensi Data Lead (`inquiries`)

| Aspek | Kebijakan |
|-------|-----------|
| Masa simpan aktif | Maksimal **12 bulan** sejak `created_at` (tanggal pengiriman inquiry). |
| Tindakan setelah > 12 bulan | Inquiry berstatus `archived` atau tidak aktif lebih dari 12 bulan **diarsipkan ke ekspor offline terenkripsi atau dihapus permanen** dari database produksi. |
| Penghapusan atas permintaan | Pemilik menghapus record inquiry (soft delete diikuti pembersihan permanen pada siklus tinjauan) bila pengirim meminta penghapusan lewat email kontak. |
| Data yang tidak disimpan | Alamat IP mentah **tidak** disimpan (hanya `ip_hash` HMAC-SHA256 dengan kunci rahasia server). Field honeypot (`website`) **tidak** disimpan. |
| Catatan di log & notifikasi | Log backend terstruktur (`stderr`) dan notifikasi error **tidak** mencatat isi `message`, email mentah, password, maupun token (NFR-12). |
| Analitik kunjungan | Menggunakan analitik ramah privasi tanpa cookie banner (Vercel Web Analytics — NFR-11) untuk agregat kunjungan dan klik CTA utama. |

### Prosedur Operasional Berkala

1. **Mingguan (NFR-07):** Ekspor backup manual dari `/admin` (`GET /api/v1/admin/export/{resource}?format=json` dan CSV untuk `inquiries`) lalu simpan di penyimpanan pribadi yang aman (bukan di repo git).
2. **Bulanan:** Tinjau inquiry berusia > 12 bulan di `/admin/inquiries`, lalu arsipkan atau hapus permanen sesuai kebijakan retensi.
3. **Jika ada permintaan penghapusan data:** Verifikasi identitas pengirim, cari inquiry berdasarkan email di `/admin`, hapus record dan catat tanggal pemenuhan tanpa menyimpan ulang isi pesan.

> **Catatan keamanan:** Pastikan file ekspor JSON/CSV tidak pernah di-commit ke GitHub dan kunci rahasia `ip_hash` tidak dibagikan.

---

## 2. Draf Konten Halaman Privasi (`/en/privacy` & `/id/privacy`)

Dipakai pada tugas `P8-T07` (`src/pages/PrivacyPage.tsx` dan kamus i18n). Sebelum rilis (`P9-T01`), ganti semua penanda `TODO(owner)`.

### Bahasa Indonesia (`/id/privacy`)

- **Judul:** Kebijakan Privasi
- **Terakhir diperbarui:** `TODO(owner): tanggal rilis v1.0`
- **Ringkasan:** Situs portofolio ini menghormati privasi pengunjung dan hanya mengumpulkan data minimal yang diperlukan untuk membalas pesan Anda serta menjaga keamanan situs.
- **1. Data yang dikumpulkan lewat formulir kontak**
  - Nama, alamat email, kategori keperluan (`Hiring`, `Freelance Project`, atau `NDA Request`), estimasi budget/timeline (opsional untuk proyek freelance), pesan Anda, preferensi bahasa aktif, serta nama proyek bila Anda meminta *NDA walkthrough*.
  - Untuk mencegah spam dan penyalahgunaan (rate limiting), server menyimpan hash satu arah (HMAC-SHA256) dari alamat IP — **bukan** alamat IP mentah — dan informasi ringkas browser (`user agent`, maks. 255 karakter).
- **2. Tujuan penggunaan & notifikasi**
  - Data formulir hanya dipakai untuk menanggapi pertanyaan, peluang kerja, diskusi proyek, atau permintaan *NDA walkthrough*.
  - Data tidak dijual atau dibagikan untuk iklan. Ringkasan singkat inquiry baru diteruskan ke pemilik situs melalui kanal notifikasi privat (bot Telegram) agar pesan segera ditanggapi.
- **3. Penyimpanan & masa retensi**
  - Pesan disimpan pada database terkelola selama maksimal **12 bulan** sejak diterima, lalu diarsipkan secara privat atau dihapus.
  - Situs ini menggunakan layanan pihak ketiga untuk operasional infrastruktur (Vercel untuk hosting web, layanan container untuk API, penyedia database PostgreSQL terkelola, serta Telegram untuk notifikasi pemilik). `TODO(owner): konfirmasi nama penyedia final (Render/Koyeb, Neon/Supabase) saat deploy.`
- **4. Analitik & cookie**
  - Situs ini menggunakan analitik ramah privasi tanpa pelacakan lintas situs dan tanpa banner cookie untuk memantau agregat kunjungan serta klik tombol utama (seperti unduhan CV, GitHub, dan LinkedIn).
  - Preferensi bahasa disimpan secara lokal di browser Anda (`localStorage`). Cookie sesi hanya digunakan pada halaman `/admin` untuk autentikasi pemilik situs.
- **5. Hak Anda**
  - Anda dapat meminta akses, koreksi, atau penghapusan pesan yang pernah Anda kirim dengan menghubungi: `TODO(owner): email kontak publik`.

### English (`/en/privacy`)

- **Title:** Privacy Policy
- **Last updated:** `TODO(owner): v1.0 release date`
- **Summary:** This portfolio website respects your privacy and collects only the minimum data needed to respond to your inquiries and keep the site secure.
- **1. Data collected via the contact form**
  - Your name, email address, inquiry category (`Hiring`, `Freelance Project`, or `NDA Request`), optional budget/timeline estimate (for freelance inquiries), message, active language preference, and the related project when requesting an NDA walkthrough.
  - To prevent spam and enforce rate limiting, the server stores a keyed one-way hash (HMAC-SHA256) of your IP address — **not** your raw IP address — and a truncated browser user agent (up to 255 characters).
- **2. Purpose & notifications**
  - Submitted information is used strictly to reply to job inquiries, project briefs, or NDA walkthrough requests.
  - Your data is never sold or shared for advertising. A brief notification about new inquiries is sent to the site owner through a private Telegram bot so messages can be answered promptly.
- **3. Storage & retention**
  - Inquiry records are stored in a managed database for up to **12 months** from submission, after which they are privately archived or deleted.
  - Core infrastructure relies on third-party providers (Vercel for frontend hosting, a container host for the API, a managed PostgreSQL provider, and Telegram for owner notifications). `TODO(owner): confirm final provider names (Render/Koyeb, Neon/Supabase) at deploy.`
- **4. Analytics & cookies**
  - This site uses privacy-friendly analytics (no cross-site tracking, no cookie banner) to understand aggregate visits and clicks on key calls to action (CV downloads, GitHub, LinkedIn).
  - Your selected language is stored locally in your browser (`localStorage`). Session cookies are used solely on `/admin` for owner authentication.
- **5. Your rights**
  - You may request access to, correction of, or deletion of any inquiry you submitted by contacting: `TODO(owner): public contact email`.
