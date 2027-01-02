import Image from "next/image";
import { Card } from "@/components/ui/card";

type AllergenInfoProps = {
  allergens: string[];
  note?: string | null;
};

// Kotak kuning berisi info alergen.
export function AllergenInfo({ allergens, note }: AllergenInfoProps) {
  // Jangan ditulis "tidak ada alergen". Bisa jadi petugasnya lupa ngisi,
  // dan itu bahaya buat anak yang punya alergi.
  if (allergens.length === 0 && !note) {
    return (
      <Card>
        <p className="font-bold">Belum ada informasi alergen</p>
        <p className="text-sm text-ink-soft">
          Tanyakan ke SPPG bila ada siswa yang punya alergi.
        </p>
      </Card>
    );
  }

  return (
    <section className="flex flex-col gap-3 rounded-card border border-warning-line bg-warning-soft p-3">
      <h2 className="flex items-center gap-2 text-[15px] font-bold text-warning">
        <Image src="/icons/warning.svg" alt="" width={20} height={20} />
        {allergens.length > 0 ? "Mengandung alergen" : "Catatan alergi"}
      </h2>

      {allergens.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {allergens.map((allergen) => (
            <li
              key={allergen}
              className="max-w-full rounded-card border-[1.5px] border-warning-chip bg-surface px-3.5 py-2 text-sm font-bold wrap-break-word text-warning-ink first-letter:uppercase"
            >
              {allergen}
            </li>
          ))}
        </ul>
      )}

      {note && (
        <p className="text-sm wrap-break-word text-warning-ink">{note}</p>
      )}
    </section>
  );
}
