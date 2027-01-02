import Image from "next/image";
import type { ComponentProps } from "react";

// Dropdown. Isinya <option> biasa, tampilannya diatur di globals.css (.select).
export function Select({ className = "", ...selectProps }: ComponentProps<"select">) {
  return (
    <div className={`relative ${className}`}>
      <select
        className="select h-13 w-full cursor-pointer rounded-control border border-line bg-surface pr-10 pl-3 focus-visible:outline-2 focus-visible:outline-primary"
        {...selectProps}
      />
      <Image
        src="/icons/chevron-down.svg"
        alt=""
        width={18}
        height={17}
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
      />
    </div>
  );
}
