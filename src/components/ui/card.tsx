import type { ComponentProps } from "react";

// Kotak putih buat ngelompokin info, misalnya daftar menu.
export function Card({ className = "", ...divProps }: ComponentProps<"div">) {
  return (
    <div
      className={`rounded-card border border-line bg-surface p-4 ${className}`}
      {...divProps}
    />
  );
}
