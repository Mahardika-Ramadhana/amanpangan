import { formatDate } from "@/lib/date";

type DayPickerProps = {
  days: string[];
  selected: string;
  onSelect: (day: string) => void;
};

// Deretan tombol hari, dari Senin sampai Sabtu.
export function DayPicker({ days, selected, onSelect }: DayPickerProps) {
  return (
    <div className="grid grid-cols-6 gap-1.5">
      {days.map((day) => {
        const isSelected = day === selected;

        return (
          <button
            key={day}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(day)}
            className={`flex h-15 cursor-pointer flex-col items-center justify-center rounded-[14px] border leading-tight transition duration-150 motion-safe:active:scale-95 ${
              isSelected
                ? "border-primary bg-primary text-white"
                : "border-line bg-surface"
            }`}
          >
            <span className={`text-xs ${isSelected ? "" : "text-ink-soft"}`}>
              {formatDate(day, { weekday: "short" })}
            </span>
            <span className="text-[17px] font-bold">
              {formatDate(day, { day: "numeric" })}
            </span>
          </button>
        );
      })}
    </div>
  );
}
