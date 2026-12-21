# Spesifikasi Lab Interaktif (`/lab`)

**Tugas:** `P6-T01` • **Ref:** FR-10, FR-11, NFR-02, NFR-08  
**Tanggal:** 22 Desember 2026 • **Status:** Disetujui untuk implementasi Fase 6.

Seluruh simulasi berjalan **100% di sisi klien (browser)** tanpa panggilan API dan dimuat terpisah melalui `React.lazy` agar tidak membebani bundle awal beranda (`NFR-02`).

---

## 1. Simulator Rate Limiter — Token Bucket (`src/features/lab/rate-limiter/`)

- **Tujuan:** Memvisualisasikan kompromi antara laju kedatangan trafik, ukuran burst (kapasitas bucket), dan laju pengisian ulang token terhadap request yang diterima, ditolak (`429`), dan estimasi latensi.
- **Model deterministik:**
  - PRNG ber-seed: **Mulberry32** (seed default `20261222`).
  - Jendela simulasi: **20 detik** (`bucket` dimulai penuh).
  - Kedatangan request per detik dibangkitkan secara deterministik di sekitar `requestRate` (distribusi Poisson menggunakan Knuth algorithm atau clamped normal via PRNG ber-seed).
  - Setiap request tiba memicu pengisian ulang token sebesar `refillRate * dt` (dibatasi `bucketSize`).
    - Jika `tokens >= 1`: token berkurang `1`, request **diterima** (`accepted`).
    - Jika `tokens < 1`: request **ditolak** (`rejected`).
  - Estimasi latensi rata-rata (ms) untuk request yang diterima dihitung secara sederhana dari latensi dasar (`18 ms`) ditambah penalti tekanan antrean proporsional terhadap rasio pemakaian bucket (`(1 - tokens / bucketSize) * 42 ms`).
- **Parameter pengguna (slider):**
  - Laju request (`requestRate`): `1` – `30` req/s (default `12`, step `1`).
  - Kapasitas bucket (`bucketSize`): `1` – `40` token (default `10`, step `1`).
  - Laju isi ulang (`refillRate`): `1` – `25` token/s (default `8`, step `1`).
- **Keluaran:** Grafik batang SVG request diterima vs ditolak per detik (20 detik), chip `Diterima`, `Ditolak`, `Latensi`, serta tombol `Reset`.

---

## 2. Threshold & Confusion Matrix Explorer (`src/features/lab/threshold-explorer/`)

- **Tujuan:** Menunjukkan trade-off klasifikasi biner antara *false positive* dan *false negative* saat menggeser ambang batas keputusan (*decision threshold*).
- **Dataset sintetis deterministik:**
  - PRNG ber-seed: **Mulberry32** (seed default `20260401`).
  - Jumlah sampel: **200** (`100` kelas positif, `100` kelas negatif).
  - Skor kelas negatif: distribusi normal (Box-Muller) `μ = 0.34`, `σ = 0.16`, di-clamp `[0.01, 0.99]`.
  - Skor kelas positif: distribusi normal (Box-Muller) `μ = 0.68`, `σ = 0.16`, di-clamp `[0.01, 0.99]`.
- **Parameter pengguna (slider):**
  - `threshold`: `0.00` – `1.00` (default `0.50`, step `0.01`).
- **Keluaran:**
  - Histogram distribusi skor SVG (10 bin `0.0–1.0`, kelas negatif & positif berdampingan, garis vertikal threshold).
  - Matriks 2×2: `TP`, `FP`, `FN`, `TN`.
  - Metrik (`aria-live="polite"`):
    - `Precision = TP / (TP + FP)` (0 jika penyebut 0)
    - `Recall = TP / (TP + FN)` (0 jika penyebut 0)
    - `F1 = 2 * Precision * Recall / (Precision + Recall)` (0 jika penyebut 0)

---

## 3. Fallback Aksesibilitas & Hemat Gerak (`FR-11`, `NFR-08`)

- Ketika `prefers-reduced-motion: reduce` aktif, kedua simulasi otomatis menampilkan komponen ringkasan statis (`StaticSummary.tsx`) tanpa animasi/grafik dinamis: skenario, rumus utama, dan tabel hasil contoh deterministik (mis. threshold `0.30`, `0.50`, `0.70`).
- Seluruh slider memiliki `<label htmlFor>` eksplisit, `<output>` nilai aktif, dukungan keyboard penuh (panah, Home, End), dan pembacaan hasil lewat `aria-live="polite"`.
