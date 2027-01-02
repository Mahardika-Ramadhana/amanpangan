import type { ComponentProps } from "react";

const variantStyles = {
  // tombol utama, misalnya "Simpan"
  primary: "bg-primary text-white",
  // tombol pendamping, misalnya "Batal"
  secondary: "border border-line bg-surface text-primary",
  // buat aksi yang berisiko, misalnya "Batalkan laporan"
  danger: "bg-danger text-white",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variantStyles;
};

// Contoh: <Button variant="secondary">Batal</Button>
// Tambah className="w-full" kalau mau selebar layar.
export function Button({
  variant = "primary",
  // Default-nya "button" biar form nggak kekirim sendiri.
  // Khusus tombol simpan di form, pakai type="submit".
  type = "button",
  className = "",
  ...buttonProps
}: ButtonProps) {
  // Kalau disabled, warnanya selalu abu-abu dan nggak ada efek pencet.
  // motion-safe: animasinya mati kalau HP-nya disetel "kurangi gerakan".
  const colors = buttonProps.disabled
    ? "cursor-not-allowed bg-muted text-ink-soft"
    : `cursor-pointer shadow-md transition duration-150 active:opacity-90 motion-safe:active:scale-97 ${variantStyles[variant]}`;

  return (
    <button
      type={type}
      // min-h-13 = 52px, biar gampang dipencet di HP
      className={`inline-flex min-h-13 items-center justify-center gap-2 rounded-control px-4 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${colors} ${className}`}
      {...buttonProps}
    />
  );
}
