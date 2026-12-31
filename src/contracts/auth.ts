import { z } from "zod";
import { deviceIdSchema, peranSchema, uuidSchema } from "./common";

export const institusiInfoSchema = z.object({
  tipe: z.enum(["sppg", "penerima_manfaat"]),
  id: uuidSchema,
  nama: z.string(),
  alamat: z.string(),
  sppg_id: uuidSchema.nullable().optional(),
  kepala_sppg: z.string().nullable().optional(),
});
export type InstitusiInfo = z.infer<typeof institusiInfoSchema>;

export const penggunaProfilSchema = z.object({
  id: uuidSchema,
  username: z.string(),
  nama: z.string(),
  peran: peranSchema,
  institusi: institusiInfoSchema.nullable(),
});
export type PenggunaProfil = z.infer<typeof penggunaProfilSchema>;

export const loginRequestSchema = z.object({
  username: z.string().min(3).max(64),
  password: z.string().min(8).max(128),
  device_id: deviceIdSchema,
});
export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const loginResponseSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  expires_in: z.number().int().positive(),
  pengguna: penggunaProfilSchema,
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const refreshRequestSchema = z.object({
  refresh_token: z.string().min(16),
  device_id: deviceIdSchema,
});
export type RefreshRequest = z.infer<typeof refreshRequestSchema>;

export const refreshResponseSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  expires_in: z.number().int().positive(),
});
export type RefreshResponse = z.infer<typeof refreshResponseSchema>;

export const logoutRequestSchema = z.object({
  device_id: deviceIdSchema,
});
export type LogoutRequest = z.infer<typeof logoutRequestSchema>;
