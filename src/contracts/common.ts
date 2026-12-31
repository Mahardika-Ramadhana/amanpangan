import { z } from "zod";
import { KODE_ERROR } from "@/lib/api/errors";

export const uuidSchema = z.uuid("Harus berupa UUID yang valid");

export const isoDateTimeSchema = z.iso.datetime({
  offset: true,
  error: "Harus berupa timestamp ISO 8601 dengan offset zona waktu",
});

export const isoDateSchema = z.iso.date(
  "Harus berupa tanggal format YYYY-MM-DD yang valid",
);

export const deviceIdSchema = z.string().min(8).max(128);

export const kodeBatchRegex = /^[A-Za-z0-9_-]{3,30}$/;

export const kodeBatchSchema = z
  .string()
  .regex(
    kodeBatchRegex,
    "Kode batch hanya boleh berisi huruf, angka, underscore, atau strip (3-30 karakter)",
  );

export const booleanQuerySchema = z.union([
  z.boolean(),
  z.enum(["true", "false"]).transform((value) => value === "true"),
]);

export const peranSchema = z.enum([
  "admin",
  "dinkes",
  "sppg",
  "penerima",
  "pimpinan",
]);
export type Peran = z.infer<typeof peranSchema>;

export const jenisPenerimaSchema = z.enum(["sekolah", "posyandu", "paud"]);
export type JenisPenerima = z.infer<typeof jenisPenerimaSchema>;

export const tipeUjiSchema = z.enum(["penerimaan", "pra_distribusi"]);
export type TipeUji = z.infer<typeof tipeUjiSchema>;

export const keputusanPenerimaanSchema = z.enum(["diterima", "ditolak"]);
export type KeputusanPenerimaan = z.infer<typeof keputusanPenerimaanSchema>;

export const keputusanPraDistribusiSchema = z.enum([
  "didistribusikan",
  "tidak_didistribusikan",
]);
export type KeputusanPraDistribusi = z.infer<
  typeof keputusanPraDistribusiSchema
>;

export const keputusanUjiSchema = z.enum([
  "diterima",
  "ditolak",
  "didistribusikan",
  "tidak_didistribusikan",
]);
export type KeputusanUji = z.infer<typeof keputusanUjiSchema>;

export const statusBatchRecordSchema = z.enum([
  "terverifikasi",
  "menunggu_verifikasi_batch",
]);
export type StatusBatchRecord = z.infer<typeof statusBatchRecordSchema>;

export const kategoriLaporanSchema = z.enum([
  "benda_asing",
  "basi_berbau",
  "rasa_tidak_normal",
  "mentah_kurang_matang",
  "kontaminasi",
  "kemasan_rusak_tumpah",
  "gejala_kesehatan",
  "lainnya",
]);
export type KategoriLaporan = z.infer<typeof kategoriLaporanSchema>;

export const statusLaporanSchema = z.enum([
  "terkirim",
  "diterima_sppg",
  "ditindaklanjuti",
  "selesai",
  "dibatalkan",
]);
export type StatusLaporan = z.infer<typeof statusLaporanSchema>;

export const prioritasSchema = z.enum(["normal", "tinggi"]);
export type Prioritas = z.infer<typeof prioritasSchema>;

export const platformPushSchema = z.enum(["webpush", "android_fcm"]);
export type PlatformPush = z.infer<typeof platformPushSchema>;

export const tipeNotifikasiSchema = z.enum([
  "laporan_baru",
  "laporan_prioritas_tinggi",
  "batch_perlu_perhatian",
  "status_laporan_berubah",
  "uji_ditolak",
]);
export type TipeNotifikasi = z.infer<typeof tipeNotifikasiSchema>;

export const kodeErrorSchema = z.enum(KODE_ERROR);

export const errorDetailSchema = z.object({
  field: z.string(),
  masalah: z.string(),
});
export type ErrorDetailDto = z.infer<typeof errorDetailSchema>;

export const errorResponseSchema = z.object({
  error: z.object({
    kode: kodeErrorSchema,
    pesan: z.string(),
    detail: z.array(errorDetailSchema).optional(),
  }),
});
export type ErrorResponse = z.infer<typeof errorResponseSchema>;

export const paginationSchema = z.object({
  next_cursor: z.string().nullable(),
  has_more: z.boolean(),
  jumlah_total_estimasi: z.number().int().min(0).optional(),
});
export type Pagination = z.infer<typeof paginationSchema>;

export const paginationQuerySchema = z.object({
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export function paginatedResponseSchema<T extends z.ZodType>(itemSchema: T) {
  return z.object({
    data: z.array(itemSchema),
    pagination: paginationSchema,
  });
}

export const idParamSchema = z.object({
  id: uuidSchema,
});
export type IdParam = z.infer<typeof idParamSchema>;

export const healthResponseSchema = z.object({
  status: z.enum(["ok", "degraded"]),
  db: z.enum(["ok", "error"]),
  waktu_server: isoDateTimeSchema,
});
export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const batchRefSchema = z
  .object({
    batch_id: uuidSchema.nullable().optional(),
    kode_batch_manual: z.string().max(30).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    const hasBatchId = typeof data.batch_id === "string" && data.batch_id.length > 0;
    const manualTrimmed =
      typeof data.kode_batch_manual === "string"
        ? data.kode_batch_manual.trim()
        : "";
    const hasManual = manualTrimmed.length > 0;

    if (
      typeof data.kode_batch_manual === "string" &&
      manualTrimmed.length === 0 &&
      !hasBatchId
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["kode_batch_manual"],
        message: "Kode batch manual tidak boleh kosong",
      });
      return;
    }

    if (!hasBatchId && !hasManual) {
      ctx.addIssue({
        code: "custom",
        path: ["batch_id"],
        message: "Minimal salah satu dari batch_id atau kode_batch_manual wajib diisi",
      });
    }
  });
export type BatchRefInput = z.infer<typeof batchRefSchema>;

export function validateDateRange(
  data: { dari?: string; sampai?: string },
  ctx: z.RefinementCtx,
): void {
  if (data.dari && data.sampai) {
    const start = Date.parse(data.dari);
    const end = Date.parse(data.sampai);
    if (!Number.isNaN(start) && !Number.isNaN(end) && start > end) {
      ctx.addIssue({
        code: "custom",
        path: ["sampai"],
        message: "Tanggal/waktu 'sampai' tidak boleh lebih awal dari 'dari'",
      });
    }
  }
}
