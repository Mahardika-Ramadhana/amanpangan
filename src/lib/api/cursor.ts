import { ApiError } from "./errors";

export interface CursorPayload {
  sort: string;
  id: string;
}

export function encodeCursor(payload: CursorPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

export function decodeCursor(raw: string): CursorPayload {
  try {
    const parsed = JSON.parse(
      Buffer.from(raw, "base64url").toString("utf8"),
    ) as unknown;
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "sort" in parsed &&
      "id" in parsed &&
      typeof (parsed as CursorPayload).sort === "string" &&
      typeof (parsed as CursorPayload).id === "string"
    ) {
      return parsed as CursorPayload;
    }
  } catch {
    // Fall through to ApiError below.
  }
  throw new ApiError(400, "VALIDASI_GAGAL", "Parameter cursor tidak valid.", [
    { field: "cursor", masalah: "format cursor rusak" },
  ]);
}

export function parseLimit(
  raw: string | null | undefined,
  defaultLimit = 20,
  maxLimit = 100,
): number {
  if (!raw) return defaultLimit;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > maxLimit) {
    throw new ApiError(
      400,
      "VALIDASI_GAGAL",
      `Parameter limit harus bilangan bulat antara 1 dan ${maxLimit}.`,
      [{ field: "limit", masalah: `harus 1..${maxLimit}` }],
    );
  }
  return parsed;
}
