import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  // Redaksi field sensitif agar kredensial dan token tidak pernah bocor ke log (NFR-7).
  redact: {
    paths: [
      "password",
      "password_awal",
      "password_baru",
      "password_hash",
      "access_token",
      "refresh_token",
      "authorization",
      "req.headers.authorization",
      "req.headers.cookie",
      "token_payload",
    ],
    censor: "[REDACTED]",
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});
