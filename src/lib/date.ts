// Semua tanggal di sini pakai format "YYYY-MM-DD", sama kayak di API.

const DAY_MS = 24 * 60 * 60 * 1000;

// Tanggal hari ini di WIB, apa pun zona waktu servernya.
export function todayWib(now = new Date()): string {
  // locale en-CA kebetulan formatnya YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

// Senin sampai Sabtu di minggu yang sama dengan tanggal yang dikasih.
// Sabtu ikut karena beberapa sekolah masuk sampai Sabtu.
export function getWorkWeek(date: string): string[] {
  const time = Date.parse(date);
  // getUTCDay: Minggu = 0. Digeser biar Senin = 0 dan Minggu = 6.
  const daysSinceMonday = (new Date(time).getUTCDay() + 6) % 7;
  const monday = time - daysSinceMonday * DAY_MS;

  return [0, 1, 2, 3, 4, 5].map((i) =>
    new Date(monday + i * DAY_MS).toISOString().slice(0, 10),
  );
}

// Contoh: formatDate("2026-10-30", { weekday: "short" }) -> "Jum"
export function formatDate(
  date: string,
  options: Intl.DateTimeFormatOptions,
): string {
  // pakai UTC biar tanggalnya nggak geser sehari
  return new Intl.DateTimeFormat("id-ID", {
    ...options,
    timeZone: "UTC",
  }).format(new Date(date));
}
