# Aturan Kerja Tim — AMANPangan

## Setup Lokal (< 5 menit)
```bash
cp .env.example .env
docker compose up -d
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

## Alur Branch & PR
1. **Jangan push langsung ke `main` atau `staging`.** Buat branch fitur dari `staging`:
   - Track 1: `feat/t1-<nama-task>`
   - Track 2: `feat/t2-<nama-task>`
   - Track 3: `feat/t3-<nama-task>`
   - Track 4: `feat/t4-<nama-task>`
   - Track 5: `feat/t5-<nama-task>`
   - Track 6: `feat/t6-<nama-task>`
2. **Contract-first:** Jika ada perubahan payload/endpoint, perbarui `docs/api/openapi.yaml` dan `src/contracts/*` terlebih dahulu lalu beri tahu tim.
3. **Hindari `git add .`:** Stage file secara spesifik agar dokumen lokal/PDF/env tidak ikut masuk commit.
4. **Gate sebelum PR:** jalankan `npm run check` sampai hijau dan minta review minimal 1 anggota tim.

## Sumber Kebenaran
- Kontrak API: `docs/api/openapi.yaml` (OpenAPI 3.1.0)
- Validasi & tipe bersama: `src/contracts/*` (Zod)
- Skema database: `src/db/schema/*` & migrasi di `src/db/migrations/*`
