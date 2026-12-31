import { z } from "zod";
import {
  batchRefSchema,
  isoDateTimeSchema,
  keputusanPenerimaanSchema,
  keputusanPraDistribusiSchema,
  keputusanUjiSchema,
  paginationQuerySchema,
  statusBatchRecordSchema,
  tipeUjiSchema,
  uuidSchema,
  validateDateRange,
} from "./common";

export const ujiDetailItemSchema = z.object({
  komponen: z.string().min(1).max(50),
  indikator: z.string().min(1).max(50),
  nilai: z.string().min(1).max(64),
});
export type UjiDetailItem = z.infer<typeof ujiDetailItemSchema>;

const organoleptikBaseShape = {
  sppg_id: uuidSchema,
  batch: batchRefSchema,
  waktu_uji: isoDateTimeSchema,
  nama_penguji: z.string().min(2).max(150),
  versi_form: z.number().int().min(1),
  detail: z.array(ujiDetailItemSchema).min(1),
  alasan: z.string().nullable().optional(),
  catatan: z.string().max(1000).nullable().optional(),
  suhu_celsius: z.number().min(-10).max(100).nullable().optional(),
};

export const createOrganoleptikPenerimaanSchema = z.object({
  ...organoleptikBaseShape,
  client_id: uuidSchema,
  tipe: z.literal("penerimaan"),
  penerima_id: uuidSchema,
  waktu_terima: isoDateTimeSchema,
  keputusan: keputusanPenerimaanSchema,
});
export type CreateOrganoleptikPenerimaan = z.infer<
  typeof createOrganoleptikPenerimaanSchema
>;

export const createOrganoleptikPraDistribusiSchema = z.object({
  ...organoleptikBaseShape,
  client_id: uuidSchema,
  tipe: z.literal("pra_distribusi"),
  penerima_id: z.null().optional(),
  jam_pemorsian: isoDateTimeSchema,
  keputusan: keputusanPraDistribusiSchema,
});
export type CreateOrganoleptikPraDistribusi = z.infer<
  typeof createOrganoleptikPraDistribusiSchema
>;

export const createOrganoleptikSchema = z
  .discriminatedUnion("tipe", [
    createOrganoleptikPenerimaanSchema,
    createOrganoleptikPraDistribusiSchema,
  ])
  .superRefine((data, ctx) => {
    const alasanTrimmed =
      typeof data.alasan === "string" ? data.alasan.trim() : "";

    if (
      data.tipe === "penerimaan" &&
      data.keputusan === "ditolak" &&
      alasanTrimmed.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["alasan"],
        message: "Alasan wajib diisi ketika keputusan ditolak",
      });
    }

    if (
      data.tipe === "pra_distribusi" &&
      data.keputusan === "tidak_didistribusikan" &&
      alasanTrimmed.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["alasan"],
        message: "Alasan wajib diisi ketika keputusan tidak_didistribusikan",
      });
    }
  });
export type CreateOrganoleptikRequest = z.infer<
  typeof createOrganoleptikSchema
>;

export const organoleptikSubmitResponseSchema = z.object({
  server_id: uuidSchema,
  client_id: uuidSchema,
  status_batch: statusBatchRecordSchema,
  waktu_server: isoDateTimeSchema,
});
export type OrganoleptikSubmitResponse = z.infer<
  typeof organoleptikSubmitResponseSchema
>;

export const organoleptikListItemSchema = z.object({
  server_id: uuidSchema,
  client_id: uuidSchema,
  tipe: tipeUjiSchema,
  sppg: z.object({
    id: uuidSchema,
    nama: z.string(),
  }),
  penerima: z
    .object({
      id: uuidSchema,
      nama: z.string(),
    })
    .nullable()
    .optional(),
  batch: z
    .object({
      id: uuidSchema,
      kode: z.string(),
    })
    .nullable()
    .optional(),
  kode_batch_manual: z.string().nullable().optional(),
  status_batch: statusBatchRecordSchema,
  waktu_terima: isoDateTimeSchema.nullable().optional(),
  jam_pemorsian: isoDateTimeSchema.nullable().optional(),
  waktu_uji: isoDateTimeSchema,
  nama_penguji: z.string(),
  kepala_sppg_snapshot: z.string().nullable().optional(),
  versi_form: z.number().int().min(1),
  keputusan: keputusanUjiSchema,
  alasan: z.string().nullable().optional(),
  suhu_celsius: z.number().nullable().optional(),
  waktu_sinkron: isoDateTimeSchema,
});
export type OrganoleptikListItem = z.infer<typeof organoleptikListItemSchema>;

export const organoleptikQuerySchema = paginationQuerySchema
  .extend({
    dari: isoDateTimeSchema.optional(),
    sampai: isoDateTimeSchema.optional(),
    sppg_id: uuidSchema.optional(),
    penerima_id: uuidSchema.optional(),
    batch_id: uuidSchema.optional(),
    tipe: tipeUjiSchema.optional(),
    keputusan: keputusanUjiSchema.optional(),
    status_batch: statusBatchRecordSchema.optional(),
  })
  .superRefine(validateDateRange);
export type OrganoleptikQuery = z.infer<typeof organoleptikQuerySchema>;
