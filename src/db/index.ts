import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getEnv } from "@/lib/env";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  __amanpanganSql?: ReturnType<typeof postgres>;
};

function createClient() {
  const env = getEnv();
  return postgres(env.DATABASE_URL, {
    max: env.NODE_ENV === "production" ? 15 : 5,
    idle_timeout: 20,
    connect_timeout: 10,
  });
}

// Reuse connection pool across Next.js hot reloads in development.
export function getSql() {
  if (!globalForDb.__amanpanganSql) {
    globalForDb.__amanpanganSql = createClient();
  }
  return globalForDb.__amanpanganSql;
}

export function getDb() {
  return drizzle(getSql(), { schema });
}

export { schema };
