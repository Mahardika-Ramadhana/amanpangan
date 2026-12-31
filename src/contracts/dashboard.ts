import { z } from "zod";
import {
  isoDateSchema,
  isoDateTimeSchema,
  tipeUjiSchema,
  uuidSchema,
  validateDateRange,
} from "./common";

export const dashPeriodeSchema = z.enum(["harian", "mingguan", "bulanan"]);
export type DashPeriode = z.infer<typeof dashPeriodeSchema>;

export const dashTampilanSchema = z.enum(["lengkap", "ringkas"]);
export type DashTampilan = z.infer<typeof dashTampilanSchema>;

const dashboardBaseFilterShape = {
  dari: isoDateSchema.optional(),
  sampai: isoDateSchema.optional(),
  wilayah: z.string().min(1).optional(),
  sppg_id: uuidSchema.optional(),
  penerima_id: uuidSchema.optional(),
  granularitas: dashPeriodeSchema.default("harian"),
  tampilan: dashTampilanSchema.default("lengkap"),
};

export const dashboardFilterSchema = z
  .object(dashboardBaseFilterShape)
  .superRefine(validateDateRange);
export type DashboardFilter = z.infer<typeof dashboardFilterSchema>;

export const dashboardRingkasanQuerySchema = z
  .object({
    ...dashboardBaseFilterShape,
    tipe: tipeUjiSchema.default("penerimaan"),
    rincian: z.enum(["sppg"]).optional(),
  })
  .superRefine(validateDateRange);
export type DashboardRingkasanQuery = z.infer<
  typeof dashboardRingkasanQuerySchema
>;

export const dashboardInsidenQuerySchema = dashboardFilterSchema;
export type DashboardInsidenQuery = z.infer<typeof dashboardInsidenQuerySchema>;

export const rekapQuerySchema = z
  .object({
    dari: isoDateSchema.optional(),
    sampai: isoDateSchema.optional(),
    wilayah: z.string().min(1).optional(),
    sppg_id: uuidSchema.optional(),
    penerima_id: uuidSchema.optional(),
    periode: dashPeriodeSchema,
  })
  .superRefine(validateDateRange);
export type RekapQuery = z.infer<typeof rekapQuerySchema>;

export const batchPerhatianQuerySchema = z
  .object({
    dari: isoDateSchema.optional(),
    sampai: isoDateSchema.optional(),
    wilayah: z.string().min(1).optional(),
    sppg_id: uuidSchema.optional(),
  })
  .superRefine(validateDateRange);
export type BatchPerhatianQuery = z.infer<typeof batchPerhatianQuerySchema>;

export const eksporQuerySchema = z
  .object({
    dari: isoDateSchema.optional(),
    sampai: isoDateSchema.optional(),
    wilayah: z.string().min(1).optional(),
    sppg_id: uuidSchema.optional(),
    jenis: z.enum(["ringkasan", "insiden", "rekap"]),
    format: z.literal("csv"),
  })
  .superRefine(validateDateRange);
export type EksporQuery = z.infer<typeof eksporQuerySchema>;

export const dashboardRingkasanResponseSchema = z.object({
  filter: z.record(z.string(), z.unknown()),
  terakhir_sinkron: isoDateTimeSchema,
  ringkasan: z.object({
    jumlah_institusi_penerima: z.number().int().min(0),
    jumlah_penerima_manfaat: z.number().int().min(0),
    jumlah_diterima: z.number().int().min(0),
    jumlah_ditolak: z.number().int().min(0),
  }),
  tren: z.array(z.record(z.string(), z.unknown())),
  per_sppg: z.array(z.record(z.string(), z.unknown())).optional(),
  catatan_data: z.object({
    menunggu_verifikasi_batch: z.number().int().min(0).optional(),
  }),
});
export type DashboardRingkasanResponse = z.infer<
  typeof dashboardRingkasanResponseSchema
>;

export const dashboardInsidenResponseSchema = z.object({
  filter: z.record(z.string(), z.unknown()),
  terakhir_sinkron: isoDateTimeSchema,
  ringkasan: z.record(z.string(), z.unknown()),
  per_kategori: z.array(z.record(z.string(), z.unknown())),
  per_status: z.array(z.record(z.string(), z.unknown())),
  tren: z.array(z.record(z.string(), z.unknown())),
  prioritas_tinggi: z.array(z.record(z.string(), z.unknown())).optional(),
});
export type DashboardInsidenResponse = z.infer<
  typeof dashboardInsidenResponseSchema
>;

export const dashboardRekapResponseSchema = z.object({
  periode: dashPeriodeSchema,
  baris: z.array(z.record(z.string(), z.unknown())),
  terakhir_sinkron: isoDateTimeSchema,
});
export type DashboardRekapResponse = z.infer<
  typeof dashboardRekapResponseSchema
>;

export const batchPerhatianItemSchema = z.object({
  batch_id: uuidSchema,
  kode_batch: z.string(),
  sppg: z.record(z.string(), z.unknown()),
  jumlah_laporan: z.number().int().min(0),
  porsi_terdampak: z.number().int().min(0),
  kategori_dominan: z.string().nullable().optional(),
  sejak: isoDateTimeSchema.nullable().optional(),
  uji_ditolak: z.number().int().min(0),
});
export type BatchPerhatianItem = z.infer<typeof batchPerhatianItemSchema>;

export const batchPerhatianResponseSchema = z.object({
  terakhir_sinkron: isoDateTimeSchema,
  data: z.array(batchPerhatianItemSchema),
});
export type BatchPerhatianResponse = z.infer<
  typeof batchPerhatianResponseSchema
>;
