## Ringkasan Perubahan
- Track / Task: (mis. `T1-W1`, `T3-W1`)
- Rujukan FR/NFR:

## Checklist Definition of Done
- [ ] Perubahan kontrak API (bila ada) sudah diperbarui lebih dulu di `docs/api/openapi.yaml` dan `src/contracts/*`.
- [ ] `npm run check` (`typecheck`, `lint`, `test`, `build`) lulus tanpa error.
- [ ] Validasi input & error message dalam Bahasa Indonesia memakai format seragam (`error.kode`, `error.pesan`, `error.detail`).
- [ ] Cakupan data sesuai peran (`FR-A2`) & perubahan sensitif tercatat di `audit_log` (tanpa password/token).
- [ ] Untuk form input (`M2`, `M3`, `M4`): sudah diuji mode offline & submit ganda (idempoten).
- [ ] Tidak ada file `.env`, credential, atau artefak lokal yang ikut ter-stage.
