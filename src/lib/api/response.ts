import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { logger } from "@/lib/logger";
import { ApiError, zodIssuesToDetails } from "./errors";

export function jsonOk<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function jsonError(err: ApiError): NextResponse {
  return NextResponse.json(
    {
      error: {
        kode: err.kode,
        pesan: err.message,
        ...(err.detail && err.detail.length > 0 ? { detail: err.detail } : {}),
      },
    },
    { status: err.status },
  );
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return jsonError(error);
  }
  if (error instanceof ZodError) {
    return jsonError(
      new ApiError(
        422,
        "VALIDASI_GAGAL",
        "Data yang dikirim tidak valid.",
        zodIssuesToDetails(error.issues),
      ),
    );
  }
  logger.error({ err: error }, "Unhandled API error");
  return jsonError(
    new ApiError(
      500,
      "KESALAHAN_SERVER",
      "Terjadi kesalahan pada server. Silakan coba lagi.",
    ),
  );
}

export function methodNotAllowed(pesan = "Metode HTTP tidak diizinkan."): NextResponse {
  return jsonError(new ApiError(405, "METODE_TIDAK_DIIZINKAN", pesan));
}
