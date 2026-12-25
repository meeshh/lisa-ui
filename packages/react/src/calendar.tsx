"use client";
import { DayPicker, type DayPickerProps } from "@daypicker/react";
import { fromIso, toIso } from "@lisa-ui/utils/dates";
import { ChevronLeft, ChevronRight } from "lucide-react";

const STEP =
  "grid size-8 place-items-center rounded-md text-soft hover:bg-raised hover:text-ink pointer-coarse:size-10";

const Chevron = ({ orientation }: { orientation?: "left" | "right" | "up" | "down" }) => {
  const Icon = orientation === "left" ? ChevronLeft : ChevronRight;
  return <Icon aria-hidden className="size-4 rtl:-scale-x-100" />;
};

export interface CalendarProps {
  /** `2026-12-31`, or empty. */
  value: string;
  onValueChange: (day: string) => void;
  /** The day that is marked as today. */
  today?: string;
  /** The day a week starts on: 0 for Sunday, 1 for Monday. */
  weekStartsOn?: 0 | 1 | 6;
  /** Its language, from `@daypicker/react/locale`, which also names its buttons. */
  locale?: DayPickerProps["locale"];
}
/** One month, to pick a day from. Needs `@daypicker/react`. */
export function Calendar({
  value,
  onValueChange,
  today = toIso(new Date()),
  weekStartsOn = 1,
  locale,
}: CalendarProps) {
  // A year that is still being typed is no month to show.
  const selected = value >= "1900" ? fromIso(value) : undefined;
  const now = fromIso(today);
  return (
    <DayPicker
      // Follows what is typed in a field.
      key={selected ? value.slice(0, 7) : ""}
      mode="single"
      required
      selected={selected}
      onSelect={(day: Date) => onValueChange(toIso(day))}
      defaultMonth={selected ?? now}
      today={now}
      weekStartsOn={weekStartsOn}
      {...(locale ? { locale } : {})}
      showOutsideDays
      fixedWeeks
      navLayout="around"
      components={{ Chevron }}
      classNames={{
        month: "grid grid-cols-[auto_1fr_auto] items-center",
        month_caption: "text-center font-medium",
        button_previous: STEP,
        button_next: STEP,
        month_grid: "col-span-3 mt-1 border-collapse",
        weekday: "h-8 text-[0.85em] font-normal text-soft",
        day: "p-0 text-center",
        day_button:
          "grid size-9 place-items-center rounded-md tabular-nums hover:bg-raised pointer-coarse:size-11",
        outside: "text-soft",
        today: "not-data-selected:text-primary [&>button]:font-semibold",
        selected: "[&>button]:bg-primary [&>button]:font-semibold [&>button]:text-on-fill",
      }}
    />
  );
}
