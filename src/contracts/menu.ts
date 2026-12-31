import { z } from "zod";
import {
  isoDateSchema,
  paginationQuerySchema,
  uuidSchema,
  validateDateRange,
} from "./common";

export const menuKomponenItemSchema = z.object({
  komponen: z.string().min(1).max(50),
  nama: z.string().min(1).max(150),
  deskripsi: z.string().max(500).nullable().optional(),
});
export type MenuKomponenItem = z.infer<typeof menuKomponenItemSchema>;

export const createMenuSchema = z.object({
  sppg_id: uuidSchema,
  tanggal: isoDateSchema,
  item: z.array(menuKomponenItemSchema).min(1),
  alergen: z.array(z.string()).default([]),
  catatan_alergi: z.string().max(500).nullable().optional(),
  batch_ids: z.array(uuidSchema).optional(),
});
export type CreateMenuRequest = z.infer<typeof createMenuSchema>;

export const updateMenuSchema = z
  .object({
    item: z.array(menuKomponenItemSchema).min(1).optional(),
    alergen: z.array(z.string()).optional(),
    catatan_alergi: z.string().max(500).nullable().optional(),
    versi_revisi: z.number().int().min(1),
  })
  .refine(
    (data) =>
      data.item !== undefined ||
      data.alergen !== undefined ||
      data.catatan_alergi !== undefined,
    {
      message:
        "Minimal satu field (item, alergen, atau catatan_alergi) wajib diisi untuk pembaruan menu",
    },
  );
export type UpdateMenuRequest = z.infer<typeof updateMenuSchema>;

export const menuItemResponseSchema = z.object({
  menu_id: uuidSchema,
  sppg: z.object({
    id: uuidSchema,
    nama: z.string(),
  }),
  tanggal: isoDateSchema,
  item: z.array(menuKomponenItemSchema),
  alergen: z.array(z.string()),
  catatan_alergi: z.string().nullable().optional(),
  batch_ids: z.array(uuidSchema).optional(),
  versi_revisi: z.number().int().min(1),
});
export type MenuItemResponse = z.infer<typeof menuItemResponseSchema>;

export const menuQuerySchema = paginationQuerySchema
  .extend({
    sppg_id: uuidSchema.optional(),
    tanggal: isoDateSchema.optional(),
    dari: isoDateSchema.optional(),
    sampai: isoDateSchema.optional(),
  })
  .superRefine(validateDateRange);
export type MenuQuery = z.infer<typeof menuQuerySchema>;
