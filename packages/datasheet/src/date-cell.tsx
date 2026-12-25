"use client";
import { DateInput, type DateInputProps } from "@lisa-ui/react/date-input";
import { CUE } from "./internal/cue.ts";
import { CellFrame, ReadCell } from "./internal/frame.tsx";

export interface DateCellProps
  extends Pick<DateInputProps, "aria-label" | "clearable" | "labels" | "today" | "weekStartsOn"> {
  column: string;
  "aria-label": string;
  /** `2026-12-31`, or empty. */
  value: string;
  onValueChange?: ((value: string) => void) | undefined;
  locked?: boolean;
  /** Such as "de-DE", for how it reads while it is locked. */
  locale?: string | undefined;
}
/**
 * A day. The arrows change it, so only Enter goes on to the next row. Has a file of its own, as it
 * needs `@daypicker/react`.
 */
export const DateCell = ({
  column,
  value,
  onValueChange,
  locked = false,
  locale,
  ...props
}: DateCellProps) => {
  if (locked || !onValueChange)
    return (
      <ReadCell column={column} quiet={locked}>
        {value
          ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(
              new Date(value),
            )
          : ""}
      </ReadCell>
    );
  return (
    <CellFrame column={column}>
      <DateInput
        {...props}
        {...{ value, onValueChange, "data-sheet-cell": column }}
        bare
        className={`-me-1.5 min-w-0 flex-1 ${CUE}`}
      />
    </CellFrame>
  );
};
