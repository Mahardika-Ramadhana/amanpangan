import { getSql } from "@/db";
import { jsonOk } from "@/lib/api/response";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET() {
  const waktu_server = new Date().toISOString();
  try {
    const sql = getSql();
    await sql`SELECT 1`;
    return jsonOk({ status: "ok", db: "ok", waktu_server }, 200);
  } catch (err) {
    logger.error({ err }, "Healthcheck database gagal");
    return jsonOk({ status: "degraded", db: "error", waktu_server }, 503);
  }
}
