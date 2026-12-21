# portfolio-web (React + Vite SPA)

Frontend SPA untuk **Personal Engineering Portfolio Platform** (React 19, Vite 6, TypeScript, Tailwind CSS v4, React Router 7, Vercel Hobby).

Status saat ini: **Fase 7 selesai di lokal** (`P4-T01`–`P4-T08`, `P5-T01`–`P5-T08`, `P6-T01`–`P6-T05`, `P7-T01`–`P7-T09`); tinggal **`P4-T09`** (deploy pratinjau Vercel & uji proxy `/api/v1/health`) serta eksekusi browser Playwright (`e2e/`).

## Dokumen acuan

Baca berurutan di folder [`docs/`](./docs/):

1. `00_README.md`
2. `01_FRD.md`
3. `02_NFR.md`
4. `03_TECH_STACK_SYSTEM_DESIGN.md`
5. `04_DB_SCHEMA_API_CONTRACT.md`
6. `05_IMPLEMENTATION_ROADMAP.md`
7. `decisions.md` & `addendum-v1.1.md` (keputusan D1–D4 & rekonsiliasi)

Referensi visual & token desain tersedia di [`design/`](./design/).

## Menjalankan lokal

```bash
cp .env.example .env
npm install
npm run dev
```

Default dev server berjalan di `http://localhost:5173` dan meneruskan `/api/v1/*` serta `/sanctum/*` ke backend Laravel lokal di `http://127.0.0.1:8000` (dapat diubah lewat `VITE_API_PROXY_TARGET`).

## Perintah kualitas & build

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
```

`npm run build` menjalankan `scripts/build-snapshot.ts` lebih dulu (mengambil snapshot data publik dari `SNAPSHOT_API_URL` atau fallback ke `src/data/snapshot.seed.json`), lalu `tsc -b && vite build`.

## Deployment Vercel (`P4-T09`)

1. Ganti placeholder `YOUR_BACKEND_HOST_HERE` di [`vercel.json`](./vercel.json) dengan host container Laravel (`Render/Koyeb`) setelah `P1-T10` aktif.
2. Atur variabel lingkungan di Vercel: `SITE_URL`, `VITE_SITE_URL`, dan opsional `SNAPSHOT_API_URL`.
3. Setelah deploy pratinjau aktif, verifikasi `GET /api/v1/health` lewat domain frontend (proxy Opsi A).

## Konvensi singkat

- Satu branch per tugas (`feat/P4-T03-routing`), pesan commit memuat ID tugas & ID kebutuhan (`FR-xx` / `NFR-xx`).
- Jangan commit `.env` atau secret. Gunakan `.env.example` (`VITE_*`, `SITE_URL`).
- Prefix bahasa `/en/...` dan `/id/...` (D2); seluruh URL absolut dibaca dari `SITE_URL` (D4).
- `features/lab/` dan `features/admin/` wajib lazy-loaded (`React.lazy`) dari `router.tsx` (NFR-02).
- `snapshot.generated.json` hanya boleh memuat field publik (tidak pernah memuat field `restricted`).
