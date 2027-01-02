import Image from "next/image";
import { Card } from "@/components/ui/card";
import type { MenuItemResponse } from "@/contracts";
import { formatDate } from "@/lib/date";

// Daftar makanan untuk satu hari.
// TODO(T4): kode batch belum ditampilkan, API baru ngasih batch_ids.
export function MenuCard({ menu }: { menu: MenuItemResponse }) {
  return (
    <Card>
      <h2 className="text-[13px] font-bold text-ink-soft">
        {formatDate(menu.tanggal, {
          weekday: "long",
          day: "numeric",
          month: "short",
        })}
      </h2>

      <ul className="mt-2 flex flex-col gap-2">
        {menu.item.map((item, index) => (
          // satu komponen bisa punya lebih dari satu makanan, jadi key-nya index
          <li key={index} className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-muted">
              <Image src="/icons/utensils.svg" alt="" width={22} height={22} />
            </span>
            <div className="min-w-0 leading-tight wrap-break-word">
              <p className="text-[13px] text-ink-soft first-letter:uppercase">
                {item.komponen}
              </p>
              <p className="font-bold">{item.nama}</p>
              {item.deskripsi && (
                <p className="text-[13px] text-ink-soft">{item.deskripsi}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
