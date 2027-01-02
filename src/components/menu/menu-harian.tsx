"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import type { MenuItemResponse } from "@/contracts";
import { getWorkWeek } from "@/lib/date";
import { fetchMenus } from "@/lib/menu-api";
import { AllergenInfo } from "./allergen-info";
import { DayPicker } from "./day-picker";
import { MenuCard } from "./menu-card";

type MenuHarianProps = {
  sppgList: { id: string; nama: string }[];
  today: string;
};

// Halaman lihat menu. Semua peran boleh lihat, jadi nggak ada tombol ubah.
export function MenuHarian({ sppgList, today }: MenuHarianProps) {
  const week = getWorkWeek(today);
  const monday = week[0];
  const saturday = week[5];

  // TODO(T2): kalau login sudah jadi, pilih SPPG asal penerima sebagai default
  const [sppgId, setSppgId] = useState(sppgList[0]?.id ?? "");
  // Minggu nggak ada di pilihan hari, jadi tampilkan Sabtu
  const [selectedDate, setSelectedDate] = useState(
    week.includes(today) ? today : saturday,
  );

  const [menus, setMenus] = useState<MenuItemResponse[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  // ditambah 1 tiap "Coba lagi" dipencet, biar useEffect di bawah jalan ulang
  const [attempt, setAttempt] = useState(0);

  // Ambil menu seminggu sekaligus, jadi ganti hari nggak perlu nunggu lagi.
  useEffect(() => {
    // Kalau SPPG keburu diganti, hasil yang lama jangan dipakai.
    let ignore = false;
    setStatus("loading");

    fetchMenus(sppgId, monday, saturday)
      .then((result) => {
        if (ignore) return;
        setMenus(result);
        setStatus("ready");
      })
      .catch(() => {
        if (!ignore) setStatus("error");
      });

    return () => {
      ignore = true;
    };
  }, [sppgId, monday, saturday, attempt]);

  const menu = menus.find((m) => m.tanggal === selectedDate);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-3 bg-surface p-4">
      <h1 className="text-[26px] font-bold">Menu Harian</h1>

      <Select
        aria-label="Pilih SPPG"
        value={sppgId}
        onChange={(event) => setSppgId(event.target.value)}
      >
        {sppgList.map((sppg) => (
          <option key={sppg.id} value={sppg.id}>
            {sppg.nama}
          </option>
        ))}
      </Select>

      <DayPicker
        days={week}
        selected={selectedDate}
        onSelect={setSelectedDate}
      />

      {status === "loading" && (
        <Card role="status" className="text-ink-soft">
          Memuat menu...
        </Card>
      )}

      {status === "error" && (
        <Card role="alert" className="flex flex-col gap-3">
          <p>Menu gagal dimuat. Periksa koneksi internet, lalu coba lagi.</p>
          <Button onClick={() => setAttempt(attempt + 1)}>Coba lagi</Button>
        </Card>
      )}

      {status === "ready" && !menu && (
        <Card>
          <p className="font-bold">Belum ada menu</p>
          <p className="text-sm text-ink-soft">
            SPPG belum mengisi menu untuk tanggal ini.
          </p>
        </Card>
      )}

      {status === "ready" && menu && (
        <>
          <MenuCard menu={menu} />
          <AllergenInfo allergens={menu.alergen} note={menu.catatan_alergi} />
        </>
      )}
    </main>
  );
}
