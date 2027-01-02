import type { MenuItemResponse } from "@/contracts";
import { getMockMenus, mockSppgList } from "@/mocks/menu";

// Sementara masih pakai data contoh. Nanti isi dua fungsi ini diganti fetch
// ke API, halamannya nggak perlu diubah.

// TODO(T2): GET /api/v1/sppg
export async function fetchSppgList(): Promise<{ id: string; nama: string }[]> {
  return mockSppgList;
}

// Ambil menu satu SPPG dari tanggal `dari` sampai `sampai`.
// TODO(T4): GET /api/v1/menu?sppg_id=...&dari=...&sampai=...
export async function fetchMenus(
  sppgId: string,
  dari: string,
  sampai: string,
): Promise<MenuItemResponse[]> {
  // pura-pura nunggu server, biar tampilan "memuat" kelihatan
  await new Promise((resolve) => setTimeout(resolve, 400));

  return getMockMenus(sppgId, dari).filter(
    (menu) => menu.tanggal >= dari && menu.tanggal <= sampai,
  );
}
