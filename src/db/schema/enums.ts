import { pgEnum } from "drizzle-orm/pg-core";

export const peranEnum = pgEnum("peran_enum", [
  "admin",
  "dinkes",
  "sppg",
  "penerima",
  "pimpinan",
]);

export const jenisPenerimaEnum = pgEnum("jenis_penerima_enum", [
  "sekolah",
  "posyandu",
  "paud",
]);

export const tipeUjiEnum = pgEnum("tipe_uji_enum", [
  "penerimaan",
  "pra_distribusi",
]);

export const keputusanUjiEnum = pgEnum("keputusan_uji_enum", [
  "diterima",
  "ditolak",
  "didistribusikan",
  "tidak_didistribusikan",
]);

export const statusBatchRecordEnum = pgEnum("status_batch_record_enum", [
  "terverifikasi",
  "menunggu_verifikasi_batch",
]);

export const kategoriLaporanEnum = pgEnum("kategori_laporan_enum", [
  "benda_asing",
  "basi_berbau",
  "rasa_tidak_normal",
  "mentah_kurang_matang",
  "kontaminasi",
  "kemasan_rusak_tumpah",
  "gejala_kesehatan",
  "lainnya",
]);

export const statusLaporanEnum = pgEnum("status_laporan_enum", [
  "terkirim",
  "diterima_sppg",
  "ditindaklanjuti",
  "selesai",
  "dibatalkan",
]);

export const prioritasEnum = pgEnum("prioritas_enum", ["normal", "tinggi"]);

export const platformPushEnum = pgEnum("platform_push_enum", [
  "webpush",
  "android_fcm",
]);

export const tipeNotifikasiEnum = pgEnum("tipe_notifikasi_enum", [
  "laporan_baru",
  "laporan_prioritas_tinggi",
  "batch_perlu_perhatian",
  "status_laporan_berubah",
  "uji_ditolak",
]);
