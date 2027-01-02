import type { MenuItemResponse } from "@/contracts";
import { getWorkWeek } from "@/lib/date";

// DATA CONTOH, bukan data asli. Hapus file ini kalau API /menu sudah jadi.

export const mockSppgList = [
  { id: "3f0c1a52-6d0e-4c0b-9a51-0d6a5e7b1c01", nama: "SPPG Wates 01" },
  { id: "3f0c1a52-6d0e-4c0b-9a51-0d6a5e7b1c02", nama: "SPPG Temon 02" },
];

// Menu seminggu buat SPPG Wates 01. Rabu sengaja kosong, buat ngetes
// tampilan "belum ada menu". SPPG Temon 02 kosong semua.
export function getMockMenus(sppgId: string, date: string): MenuItemResponse[] {
  const sppg = mockSppgList[0];
  if (sppgId !== sppg.id) return [];

  const [senin, selasa, , kamis, jumat, sabtu] = getWorkWeek(date);

  return [
    {
      menu_id: "8b1d7c40-2f7e-4a55-8f0e-5a1c9d3e2b01",
      sppg,
      tanggal: senin,
      item: [
        { komponen: "nasi", nama: "Nasi putih" },
        { komponen: "sayur", nama: "Tumis buncis" },
        {
          komponen: "lauk",
          nama: "Ikan bumbu kuning",
          deskripsi: "Ikan nila goreng",
        },
        { komponen: "buah", nama: "Jeruk" },
      ],
      alergen: ["ikan"],
      catatan_alergi: "Siswa alergi ikan disarankan tidak makan lauk hari ini.",
      versi_revisi: 1,
    },
    {
      // alergennya belum diisi
      menu_id: "8b1d7c40-2f7e-4a55-8f0e-5a1c9d3e2b02",
      sppg,
      tanggal: selasa,
      item: [
        { komponen: "nasi", nama: "Nasi putih" },
        { komponen: "sayur", nama: "Sayur bening bayam" },
        { komponen: "lauk", nama: "Ayam bakar" },
        { komponen: "buah", nama: "Semangka" },
      ],
      alergen: [],
      catatan_alergi: null,
      versi_revisi: 1,
    },
    {
      // alergen ada, tapi catatannya kosong
      menu_id: "8b1d7c40-2f7e-4a55-8f0e-5a1c9d3e2b03",
      sppg,
      tanggal: kamis,
      item: [
        { komponen: "nasi", nama: "Nasi merah" },
        { komponen: "sayur", nama: "Capcay" },
        { komponen: "lauk", nama: "Tempe dan tahu goreng" },
        { komponen: "buah", nama: "Pepaya" },
        { komponen: "lainnya", nama: "Susu UHT" },
      ],
      alergen: ["kedelai", "susu"],
      catatan_alergi: null,
      versi_revisi: 1,
    },
    {
      menu_id: "8b1d7c40-2f7e-4a55-8f0e-5a1c9d3e2b04",
      sppg,
      tanggal: jumat,
      item: [
        { komponen: "nasi", nama: "Nasi putih" },
        { komponen: "sayur", nama: "Sayur sop wortel kentang" },
        {
          komponen: "lauk",
          nama: "Ayam goreng tepung",
          deskripsi: "Digoreng dengan tepung terigu dan telur",
        },
        { komponen: "buah", nama: "Pisang" },
      ],
      alergen: ["telur", "gluten"],
      catatan_alergi:
        "Siswa alergi telur/gluten disarankan tidak makan lauk hari ini.",
      versi_revisi: 1,
    },
    {
      menu_id: "8b1d7c40-2f7e-4a55-8f0e-5a1c9d3e2b05",
      sppg,
      tanggal: sabtu,
      item: [
        { komponen: "nasi", nama: "Nasi kuning" },
        { komponen: "sayur", nama: "Urap sayur" },
        { komponen: "lauk", nama: "Telur balado" },
        { komponen: "buah", nama: "Melon" },
      ],
      alergen: ["telur"],
      catatan_alergi: null,
      versi_revisi: 1,
    },
  ];
}
