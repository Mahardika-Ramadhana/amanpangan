import type { Metadata } from "next";
import { MenuHarian } from "@/components/menu/menu-harian";
import { todayWib } from "@/lib/date";
import { fetchSppgList } from "@/lib/menu-api";

export const metadata: Metadata = { title: "Menu Harian" };

// Tanpa ini, tanggal "hari ini" kekunci di tanggal waktu build.
export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const sppgList = await fetchSppgList();

  return <MenuHarian sppgList={sppgList} today={todayWib()} />;
}
