# portfolio-web (React + Vite SPA)

Frontend SPA untuk **Personal Engineering Portfolio Platform** (React, Vite, TypeScript, Tailwind CSS, React Router, Vercel Hobby).

Status saat ini: **Fase 0** (persiapan dokumen, ekspor referensi desain, dan kerangka repositori — belum ada kode aplikasi).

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

`TODO`: Akan diisi mulai **Fase 4 (`P4-T01` – `P4-T08`)** setelah Vite + React + TypeScript di-scaffold beserta `.env.example` dan `vercel.json`.

## Konvensi singkat

- Satu branch per tugas (`feat/P4-T03-routing`), pesan commit memuat ID tugas & ID kebutuhan (`FR-xx` / `NFR-xx`).
- Jangan commit `.env` atau secret. Gunakan `.env.example` (`VITE_*`, `SITE_URL`).
- Prefix bahasa `/en/...` dan `/id/...` (D2); seluruh URL absolut dibaca dari `SITE_URL` (D4).
- `features/lab/` dan `features/admin/` wajib lazy-loaded (`React.lazy`) dari `router.tsx` (NFR-02).
- `snapshot.generated.json` hanya boleh memuat field publik (tidak pernah memuat field `restricted`).
