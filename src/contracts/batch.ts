import { z } from "zod";
import {
  booleanQuerySchema,
  isoDateSchema,
  kodeBatchSchema,
  paginationQuerySchema,
  uuidSchema,
  validateDateRange,
} from "./common";

// Persistence uppercases kode_batch to satisfy DB CHECK chk_batch_kode_format.
export const createBatchSchema = z.object({
  sppg_id: uuidSchema,
  tanggal_masak: isoDateSchema,
  kode_batch: kodeBatchSchema,
  menu_id: uuidSchema.nullable().optional(),
  jumlah_porsi: z.number().int().min(1).nullable().optional(),
});
export type CreateBatchRequest = z.infer<typeof createBatchSchema>;

export const createBatchResponseSchema = z.object({
  batch_id: uuidSchema,
  sppg_id: uuidSchema,
  tanggal_masak: isoDateSchema,
  kode_batch: z.string(),
  menu_id: uuidSchema.nullable().optional(),
  jumlah_porsi: z.number().int().nullable().optional(),
  rekonsiliasi: z.object({
    uji_terhubung: z.number().int().min(0),
    laporan_terhubung: z.number().int().min(0),
  }),
});
export type CreateBatchResponse = z.infer<typeof createBatchResponseSchema>;

export const batchItemSchema = z.object({
  batch_id: uuidSchema,
  sppg: z.object({
    id: uuidSchema,
    nama: z.string(),
  }),
  tanggal_masak: isoDateSchema,
  kode_batch: z.string(),
  menu_id: uuidSchema.nullable().optional(),
  perlu_perhatian: z.boolean(),
  jumlah_uji: z.number().int().min(0),
  jumlah_laporan: z.number().int().min(0),
});
export type BatchItem = z.infer<typeof batchItemSchema>;

export const batchJejakResponseSchema = z.object({
  batch: z.record(z.string(), z.unknown()),
  pra_distribusi: z.array(z.record(z.string(), z.unknown())),
  penerimaan: z.array(z.record(z.string(), z.unknown())),
  laporan: z.array(z.record(z.string(), z.unknown())),
  ringkas: z.object({
    uji_diterima: z.number().int().min(0),
    uji_ditolak: z.number().int().min(0),
    jumlah_laporan: z.number().int().min(0),
    porsi_terdampak: z.number().int().min(0),
    perlu_perhatian: z.boolean(),
  }),
});
export type BatchJejakResponse = z.infer<typeof batchJejakResponseSchema>;

export const batchQuerySchema = paginationQuerySchema
  .extend({
    sppg_id: uuidSchema.optional(),
    dari: isoDateSchema.optional(),
    sampai: isoDateSchema.optional(),
    kode: z.string().min(1).max(30).optional(),
    perlu_perhatian: booleanQuerySchema.optional(),
  })
  .superRefine(validateDateRange);
export type BatchQuery = z.infer<typeof batchQuerySchema>;
