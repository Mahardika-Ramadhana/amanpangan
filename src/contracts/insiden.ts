import { z } from "zod";
import {
  batchRefSchema,
  booleanQuerySchema,
  isoDateTimeSchema,
  kategoriLaporanSchema,
  paginationQuerySchema,
  prioritasSchema,
  statusBatchRecordSchema,
  statusLaporanSchema,
  uuidSchema,
  validateDateRange,
} from "./common";

export const createInsidenSchema = z
  .object({
    client_id: uuidSchema,
    sppg_id: uuidSchema,
    penerima_id: uuidSchema,
    batch: batchRefSchema,
    komponen: z.array(z.string().min(1)).min(1),
    kategori: kategoriLaporanSchema,
    jumlah_porsi_terdampak: z.number().int().min(1).max(10000),
    waktu_kejadian: isoDateTimeSchema,
    deskripsi: z.string().max(1000).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    const deskripsiTrimmed =
      typeof data.deskripsi === "string" ? data.deskripsi.trim() : "";

    // Matches DB CHECK constraint chk_laporan_lainnya_desc.
    if (data.kategori === "lainnya" && deskripsiTrimmed.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["deskripsi"],
        message: "Deskripsi wajib diisi ketika kategori adalah lainnya",
      });
    }
  });
export type CreateInsidenRequest = z.infer<typeof createInsidenSchema>;

export const insidenSubmitResponseSchema = z.object({
  server_id: uuidSchema,
  client_id: uuidSchema,
  status: statusLaporanSchema,
  prioritas: prioritasSchema,
  status_batch: statusBatchRecordSchema,
  versi_revisi: z.number().int().min(1),
  waktu_server: isoDateTimeSchema,
});
export type InsidenSubmitResponse = z.infer<typeof insidenSubmitResponseSchema>;

export const insidenFotoResponseSchema = z.object({
  laporan_id: uuidSchema,
  foto: z.object({
    ukuran_byte: z.number().int().min(1).max(5242880),
    tipe: z.enum(["image/jpeg", "image/png", "image/webp"]),
    waktu_upload: isoDateTimeSchema,
  }),
});
export type InsidenFotoResponse = z.infer<typeof insidenFotoResponseSchema>;

export const insidenListItemSchema = z.object({
  server_id: uuidSchema,
  client_id: uuidSchema,
  sppg: z.record(z.string(), z.unknown()),
  penerima: z.record(z.string(), z.unknown()),
  batch: z.record(z.string(), z.unknown()).nullable().optional(),
  komponen: z.array(z.string()),
  kategori: kategoriLaporanSchema,
  jumlah_porsi_terdampak: z.number().int().min(1),
  waktu_kejadian: isoDateTimeSchema,
  status: statusLaporanSchema,
  prioritas: prioritasSchema,
  ada_foto: z.boolean(),
  baru: z.boolean().optional(),
  waktu_sinkron: isoDateTimeSchema,
});
export type InsidenListItem = z.infer<typeof insidenListItemSchema>;

export const insidenRiwayatStatusItemSchema = z.object({
  status: statusLaporanSchema,
  oleh: z.string(),
  waktu: isoDateTimeSchema,
  tanggapan: z.string().nullable().optional(),
  alasan_batal: z.string().nullable().optional(),
});
export type InsidenRiwayatStatusItem = z.infer<
  typeof insidenRiwayatStatusItemSchema
>;

export const insidenDetailSchema = insidenListItemSchema.extend({
  deskripsi: z.string().nullable().optional(),
  foto_url: z.url().nullable().optional(),
  tanggapan_terakhir: z.string().nullable().optional(),
  versi_revisi: z.number().int().min(1),
  riwayat_status: z.array(insidenRiwayatStatusItemSchema),
});
export type InsidenDetail = z.infer<typeof insidenDetailSchema>;

export const updateInsidenStatusSchema = z
  .object({
    status: statusLaporanSchema,
    tanggapan: z.string().max(1000).nullable().optional(),
    alasan_batal: z.string().max(1000).nullable().optional(),
    versi_revisi: z.number().int().min(1),
  })
  .superRefine((data, ctx) => {
    const tanggapanTrimmed =
      typeof data.tanggapan === "string" ? data.tanggapan.trim() : "";
    const alasanBatalTrimmed =
      typeof data.alasan_batal === "string" ? data.alasan_batal.trim() : "";

    // Matches DB CHECK constraints chk_status_log_selesai & chk_status_log_batal.
    if (data.status === "selesai" && tanggapanTrimmed.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["tanggapan"],
        message: "Tanggapan wajib diisi ketika status diubah menjadi selesai",
      });
    }

    if (data.status === "dibatalkan" && alasanBatalTrimmed.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["alasan_batal"],
        message:
          "Alasan pembatalan wajib diisi ketika status diubah menjadi dibatalkan",
      });
    }
  });
export type UpdateInsidenStatusRequest = z.infer<
  typeof updateInsidenStatusSchema
>;

export const insidenStatusListQuerySchema = z
  .string()
  .transform((value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0),
  )
  .pipe(z.array(statusLaporanSchema).min(1));

export const insidenQuerySchema = paginationQuerySchema
  .extend({
    status: insidenStatusListQuerySchema.optional(),
    kategori: kategoriLaporanSchema.optional(),
    prioritas: prioritasSchema.optional(),
    sppg_id: uuidSchema.optional(),
    penerima_id: uuidSchema.optional(),
    batch_id: uuidSchema.optional(),
    dari: isoDateTimeSchema.optional(),
    sampai: isoDateTimeSchema.optional(),
    belum_ditanggapi: booleanQuerySchema.optional(),
  })
  .superRefine(validateDateRange);
export type InsidenQuery = z.infer<typeof insidenQuerySchema>;
