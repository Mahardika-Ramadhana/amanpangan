import { z } from "zod";
import {
  booleanQuerySchema,
  isoDateTimeSchema,
  jenisPenerimaSchema,
  paginationQuerySchema,
  peranSchema,
  uuidSchema,
  validateDateRange,
  type Peran,
} from "./common";

function validateRoleInstitution(
  peran: Peran,
  sppgId: string | null | undefined,
  penerimaId: string | null | undefined,
  ctx: z.RefinementCtx,
): void {
  const hasSppg = typeof sppgId === "string" && sppgId.length > 0;
  const hasPenerima = typeof penerimaId === "string" && penerimaId.length > 0;

  if (peran === "sppg") {
    if (!hasSppg) {
      ctx.addIssue({
        code: "custom",
        path: ["sppg_id"],
        message: "Peran sppg wajib memiliki sppg_id",
      });
    }
    if (hasPenerima) {
      ctx.addIssue({
        code: "custom",
        path: ["penerima_id"],
        message: "Peran sppg tidak boleh memiliki penerima_id",
      });
    }
    return;
  }

  if (peran === "penerima") {
    if (!hasPenerima) {
      ctx.addIssue({
        code: "custom",
        path: ["penerima_id"],
        message: "Peran penerima wajib memiliki penerima_id",
      });
    }
    if (hasSppg) {
      ctx.addIssue({
        code: "custom",
        path: ["sppg_id"],
        message: "Peran penerima tidak boleh memiliki sppg_id",
      });
    }
    return;
  }

  // Matches DB CHECK constraint chk_pengguna_institusi for admin/dinkes/pimpinan.
  if (hasSppg) {
    ctx.addIssue({
      code: "custom",
      path: ["sppg_id"],
      message: `Peran ${peran} tidak boleh memiliki sppg_id`,
    });
  }
  if (hasPenerima) {
    ctx.addIssue({
      code: "custom",
      path: ["penerima_id"],
      message: `Peran ${peran} tidak boleh memiliki penerima_id`,
    });
  }
}

export const sppgSchema = z.object({
  id: uuidSchema,
  kode: z.string(),
  nama: z.string(),
  kepala_sppg: z.string(),
  alamat: z.string(),
  wilayah: z.string(),
  status_aktif: z.boolean(),
});
export type Sppg = z.infer<typeof sppgSchema>;

export const createSppgSchema = z.object({
  kode: z.string().min(2).max(20),
  nama: z.string().min(3).max(150),
  kepala_sppg: z.string().min(3).max(150),
  alamat: z.string().min(5),
  wilayah: z.string().min(2).max(100),
});
export type CreateSppgRequest = z.infer<typeof createSppgSchema>;

export const updateSppgSchema = z.object({
  nama: z.string().min(3).max(150).optional(),
  kepala_sppg: z.string().min(3).max(150).optional(),
  alamat: z.string().min(5).optional(),
  wilayah: z.string().min(2).max(100).optional(),
  status_aktif: z.boolean().optional(),
});
export type UpdateSppgRequest = z.infer<typeof updateSppgSchema>;

export const sppgQuerySchema = paginationQuerySchema.extend({
  wilayah: z.string().min(1).optional(),
  q: z.string().min(1).optional(),
  aktif: booleanQuerySchema.optional(),
});
export type SppgQuery = z.infer<typeof sppgQuerySchema>;

export const penerimaSchema = z.object({
  id: uuidSchema,
  kode: z.string(),
  sppg_id: uuidSchema,
  nama: z.string(),
  jenis: jenisPenerimaSchema,
  alamat: z.string(),
  wilayah: z.string(),
  jumlah_penerima: z.number().int().min(0),
  status_aktif: z.boolean(),
});
export type Penerima = z.infer<typeof penerimaSchema>;

export const createPenerimaSchema = z.object({
  kode: z.string().min(2).max(20),
  sppg_id: uuidSchema,
  nama: z.string().min(3).max(150),
  jenis: jenisPenerimaSchema,
  alamat: z.string().min(5),
  wilayah: z.string().min(2).max(100),
  jumlah_penerima: z.number().int().min(0).default(0),
});
export type CreatePenerimaRequest = z.infer<typeof createPenerimaSchema>;

export const updatePenerimaSchema = z.object({
  sppg_id: uuidSchema.optional(),
  nama: z.string().min(3).max(150).optional(),
  jenis: jenisPenerimaSchema.optional(),
  alamat: z.string().min(5).optional(),
  wilayah: z.string().min(2).max(100).optional(),
  jumlah_penerima: z.number().int().min(0).optional(),
  status_aktif: z.boolean().optional(),
});
export type UpdatePenerimaRequest = z.infer<typeof updatePenerimaSchema>;

export const penerimaQuerySchema = paginationQuerySchema.extend({
  sppg_id: uuidSchema.optional(),
  jenis: jenisPenerimaSchema.optional(),
  wilayah: z.string().min(1).optional(),
  q: z.string().min(1).optional(),
  aktif: booleanQuerySchema.optional(),
});
export type PenerimaQuery = z.infer<typeof penerimaQuerySchema>;

export const penggunaAdminViewSchema = z.object({
  id: uuidSchema,
  username: z.string(),
  nama: z.string(),
  peran: peranSchema,
  sppg_id: uuidSchema.nullable(),
  penerima_id: uuidSchema.nullable(),
  status_aktif: z.boolean(),
});
export type PenggunaAdminView = z.infer<typeof penggunaAdminViewSchema>;

export const createPenggunaSchema = z
  .object({
    username: z.string().min(3).max(64),
    password_awal: z.string().min(8).max(128),
    nama: z.string().min(2).max(150),
    peran: peranSchema,
    sppg_id: uuidSchema.nullable().optional(),
    penerima_id: uuidSchema.nullable().optional(),
  })
  .superRefine((data, ctx) => {
    validateRoleInstitution(data.peran, data.sppg_id, data.penerima_id, ctx);
  });
export type CreatePenggunaRequest = z.infer<typeof createPenggunaSchema>;

export const updatePenggunaSchema = z
  .object({
    nama: z.string().min(2).max(150).optional(),
    peran: peranSchema.optional(),
    sppg_id: uuidSchema.nullable().optional(),
    penerima_id: uuidSchema.nullable().optional(),
    password_baru: z.string().min(8).max(128).optional(),
    status_aktif: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.peran !== undefined) {
      validateRoleInstitution(data.peran, data.sppg_id, data.penerima_id, ctx);
      return;
    }
    if (
      typeof data.sppg_id === "string" &&
      typeof data.penerima_id === "string"
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["penerima_id"],
        message: "Pengguna tidak boleh memiliki sppg_id dan penerima_id sekaligus",
      });
    }
  });
export type UpdatePenggunaRequest = z.infer<typeof updatePenggunaSchema>;

export const penggunaQuerySchema = paginationQuerySchema.extend({
  peran: peranSchema.optional(),
  sppg_id: uuidSchema.optional(),
  penerima_id: uuidSchema.optional(),
  aktif: booleanQuerySchema.optional(),
  q: z.string().min(1).optional(),
});
export type PenggunaQuery = z.infer<typeof penggunaQuerySchema>;

export const indikatorDefSchema = z.object({
  kunci: z.string().min(2).max(50),
  label: z.string().min(2).max(100),
  pilihan: z.array(z.string().min(1)).min(2),
});
export type IndikatorDef = z.infer<typeof indikatorDefSchema>;

export const versiFormSchema = z.object({
  versi: z.number().int().min(1),
  aktif_sejak: isoDateTimeSchema,
  komponen: z.array(z.string().min(1)).min(1),
  indikator: z.array(indikatorDefSchema).min(1),
});
export type VersiForm = z.infer<typeof versiFormSchema>;

export const publishVersiFormSchema = z.object({
  komponen: z.array(z.string().min(1)).min(1),
  indikator: z.array(indikatorDefSchema).min(1),
});
export type PublishVersiFormRequest = z.infer<typeof publishVersiFormSchema>;

export const ambangPerhatianSchema = z.object({
  jumlah_laporan_min: z.number().int().min(1),
  porsi_terdampak_min: z.number().int().min(1),
});
export type AmbangPerhatian = z.infer<typeof ambangPerhatianSchema>;

export const auditLogItemSchema = z.object({
  id: uuidSchema,
  pengguna: z
    .object({
      id: uuidSchema,
      nama: z.string(),
    })
    .nullable()
    .optional(),
  aksi: z.string(),
  entitas: z.string(),
  entitas_id: uuidSchema,
  nilai_sebelum: z.record(z.string(), z.unknown()).nullable().optional(),
  nilai_sesudah: z.record(z.string(), z.unknown()).nullable().optional(),
  waktu: isoDateTimeSchema,
});
export type AuditLogItem = z.infer<typeof auditLogItemSchema>;

export const auditLogQuerySchema = paginationQuerySchema
  .extend({
    entitas: z.string().min(1).optional(),
    entitas_id: uuidSchema.optional(),
    pengguna_id: uuidSchema.optional(),
    dari: isoDateTimeSchema.optional(),
    sampai: isoDateTimeSchema.optional(),
  })
  .superRefine(validateDateRange);
export type AuditLogQuery = z.infer<typeof auditLogQuerySchema>;
