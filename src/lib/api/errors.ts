export const KODE_ERROR = [
  "VALIDASI_GAGAL",
  "KREDENSIAL_SALAH",
  "TOKEN_TIDAK_VALID",
  "REFRESH_TIDAK_VALID",
  "AKUN_NONAKTIF",
  "AKSES_DITOLAK",
  "TIDAK_DITEMUKAN",
  "METODE_TIDAK_DIIZINKAN",
  "SUDAH_DIUBAH",
  "PENGGUNA_SUDAH_ADA",
  "SPPG_SUDAH_ADA",
  "PENERIMA_SUDAH_ADA",
  "BATCH_SUDAH_ADA",
  "MENU_SUDAH_ADA",
  "LAPORAN_SUDAH_FINAL",
  "FILE_TERLALU_BESAR",
  "TIPE_FILE_TIDAK_DIDUKUNG",
  "FORM_USANG",
  "BATCH_TIDAK_KENAL",
  "TRANSISI_TIDAK_VALID",
  "RENTANG_TERLALU_BESAR",
  "TERLALU_BANYAK_REQUEST",
  "KESALAHAN_SERVER",
  "LAYANAN_TIDAK_TERSEDIA",
] as const;

export type KodeError = (typeof KODE_ERROR)[number];

export interface ErrorDetail {
  field: string;
  masalah: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly kode: KodeError;
  readonly detail?: ErrorDetail[];

  constructor(
    status: number,
    kode: KodeError,
    pesan: string,
    detail?: ErrorDetail[],
  ) {
    super(pesan);
    this.name = "ApiError";
    this.status = status;
    this.kode = kode;
    this.detail = detail;
  }
}

export function zodIssuesToDetails(
  issues: { path: PropertyKey[]; message: string }[],
): ErrorDetail[] {
  return issues.map((issue) => ({
    field: issue.path.map(String).join(".") || "body",
    masalah: issue.message,
  }));
}
