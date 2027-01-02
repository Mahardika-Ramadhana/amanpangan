import { describe, expect, it } from "vitest";
import { formatDate, getWorkWeek, todayWib } from "@/lib/date";

describe("date", () => {
  const week = [
    "2026-12-28",
    "2026-12-29",
    "2026-12-30",
    "2026-12-31",
    "2027-01-01",
    "2027-01-02",
  ];

  it("ngasih Senin sampai Sabtu, termasuk pas ganti tahun", () => {
    expect(getWorkWeek("2026-12-28")).toEqual(week); // Senin
    expect(getWorkWeek("2026-12-30")).toEqual(week); // Rabu
    expect(getWorkWeek("2027-01-03")).toEqual(week); // Minggu
  });

  it("pakai tanggal WIB, bukan UTC", () => {
    // jam 18.00 UTC itu sudah jam 01.00 besoknya di WIB
    expect(todayWib(new Date("2026-10-30T18:00:00Z"))).toBe("2026-10-31");
  });

  it("nulis nama hari dalam bahasa Indonesia", () => {
    expect(formatDate("2026-10-30", { weekday: "long" })).toBe("Jumat");
  });
});
