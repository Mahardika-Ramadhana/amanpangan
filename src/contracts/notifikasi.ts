import { z } from "zod";
import {
  booleanQuerySchema,
  deviceIdSchema,
  isoDateTimeSchema,
  paginationQuerySchema,
  paginationSchema,
  platformPushSchema,
  prioritasSchema,
  tipeNotifikasiSchema,
  uuidSchema,
} from "./common";

export const registerPushTokenSchema = z.object({
  device_id: deviceIdSchema,
  platform: platformPushSchema,
  token_payload: z
    .record(z.string(), z.unknown())
    .refine((value) => Object.keys(value).length > 0, {
      message: "token_payload tidak boleh kosong",
    }),
});
export type RegisterPushTokenRequest = z.infer<typeof registerPushTokenSchema>;

export const deviceIdParamSchema = z.object({
  device_id: deviceIdSchema,
});
export type DeviceIdParam = z.infer<typeof deviceIdParamSchema>;

export const notifikasiQuerySchema = paginationQuerySchema.extend({
  belum_dibaca: booleanQuerySchema.optional(),
});
export type NotifikasiQuery = z.infer<typeof notifikasiQuerySchema>;

export const notifikasiItemSchema = z.object({
  id: uuidSchema,
  tipe: tipeNotifikasiSchema,
  judul: z.string(),
  isi: z.string(),
  ref: z.object({
    jenis: z.string(),
    id: uuidSchema,
  }),
  prioritas: prioritasSchema,
  dibaca: z.boolean(),
  waktu: isoDateTimeSchema,
});
export type NotifikasiItem = z.infer<typeof notifikasiItemSchema>;

export const notifikasiListResponseSchema = z.object({
  data: z.array(notifikasiItemSchema),
  pagination: paginationSchema,
  jumlah_belum_dibaca: z.number().int().min(0),
});
export type NotifikasiListResponse = z.infer<
  typeof notifikasiListResponseSchema
>;
