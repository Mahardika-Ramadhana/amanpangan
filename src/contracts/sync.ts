import { z } from "zod";
import {
  deviceIdSchema,
  errorDetailSchema,
  isoDateTimeSchema,
  kodeErrorSchema,
  prioritasSchema,
  statusBatchRecordSchema,
  statusLaporanSchema,
  uuidSchema,
} from "./common";
import { versiFormSchema } from "./master";

export const syncRecordTipeSchema = z.enum([
  "uji_organoleptik",
  "laporan_masalah",
]);
export type SyncRecordTipe = z.infer<typeof syncRecordTipeSchema>;

// Outer payload stays loosely typed so a single invalid record can be rejected
// per item without failing the entire /sync push batch.
export const syncPushRecordSchema = z.object({
  tipe: syncRecordTipeSchema,
  client_id: uuidSchema,
  payload: z.record(z.string(), z.unknown()),
});
export type SyncPushRecord = z.infer<typeof syncPushRecordSchema>;

export const syncPushRequestSchema = z.object({
  device_id: deviceIdSchema,
  waktu_kirim: isoDateTimeSchema,
  records: z.array(syncPushRecordSchema).min(1).max(50),
});
export type SyncPushRequest = z.infer<typeof syncPushRequestSchema>;

export const syncPushResultItemSchema = z.object({
  client_id: uuidSchema,
  tipe: syncRecordTipeSchema,
  status: z.enum(["accepted", "rejected"]),
  hasil: z.enum(["baru", "duplikat"]).nullable().optional(),
  server_id: uuidSchema.nullable().optional(),
  status_batch: statusBatchRecordSchema.nullable().optional(),
  status_laporan: statusLaporanSchema.nullable().optional(),
  prioritas: prioritasSchema.nullable().optional(),
  kode_error: kodeErrorSchema.nullable().optional(),
  detail: z.array(errorDetailSchema).nullable().optional(),
});
export type SyncPushResultItem = z.infer<typeof syncPushResultItemSchema>;

export const syncPushResponseSchema = z.object({
  hasil: z.array(syncPushResultItemSchema),
  waktu_server: isoDateTimeSchema,
});
export type SyncPushResponse = z.infer<typeof syncPushResponseSchema>;

export const syncPullTipeSchema = z.enum([
  "status_laporan",
  "versi_form",
  "batch",
  "menu",
  "semua",
]);
export type SyncPullTipe = z.infer<typeof syncPullTipeSchema>;

export const syncPullQuerySchema = z.object({
  sejak: isoDateTimeSchema.optional(),
  tipe: syncPullTipeSchema.default("semua"),
  limit: z.coerce.number().int().min(1).max(200).default(100),
});
export type SyncPullQuery = z.infer<typeof syncPullQuerySchema>;

export const syncPullResponseSchema = z.object({
  sejak: isoDateTimeSchema.nullable(),
  next_sejak: isoDateTimeSchema,
  punya_lagi: z.boolean(),
  perubahan: z.object({
    status_laporan: z.array(z.record(z.string(), z.unknown())).optional(),
    versi_form: versiFormSchema.nullable().optional(),
    batch: z.array(z.record(z.string(), z.unknown())).optional(),
    menu: z.array(z.record(z.string(), z.unknown())).optional(),
  }),
});
export type SyncPullResponse = z.infer<typeof syncPullResponseSchema>;
