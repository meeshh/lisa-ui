"use client";
import { Progress as Base } from "@base-ui/react/progress";
import type { ReactNode } from "react";
import { cn } from "./cn.tsx";

export interface ProgressBarProps {
  /** How much is done, or null while nobody knows how long it takes. */
  value: number | null;
  /** What it comes to once all is done. */
  max?: number;
  /** What is going on, over the bar. Without it, it needs an `aria-label` or `aria-labelledby`. */
  label?: ReactNode;
  "aria-label"?: string | undefined;
  "aria-labelledby"?: string | undefined;
  /** Shows the value at the end of the label. */
  showValue?: boolean;
  /** The value in words, such as "3 of 8", to see and to hear. A percentage, if not given. */
  valueText?: (value: number, max: number) => string;
  /** What a screen reader says while the value is null. */
  waitingText?: string;
  className?: string;
}
const percentage = (value: number, max: number) => `${Math.round((value / max) * 100)}%`;

/** How much of something is done. For named steps there is `Steps`. */
export const ProgressBar = ({
  value,
  max = 100,
  label,
  showValue = false,
  valueText = percentage,
  waitingText = "In progress",
  className,
  ...props
}: ProgressBarProps) => {
  const words = value === null ? waitingText : valueText(Math.min(max, Math.max(0, value)), max);
  const valueShown = showValue && value !== null;
  return (
    <Base.Root
      value={value}
      max={max}
      getAriaValueText={() => words}
      className={cn("grid min-w-0 gap-1.5", className)}
      {...props}
    >
      {label || valueShown ? (
        <div className="flex items-baseline justify-between gap-4">
          {label ? <Base.Label className="min-w-0">{label}</Base.Label> : null}
          {valueShown ? (
            <Base.Value className="ms-auto shrink-0 text-[0.9em] text-soft tabular-nums">
              {() => <bdi>{words}</bdi>}
            </Base.Value>
          ) : null}
        </div>
      ) : null}
      <Base.Track className="relative h-[6px] overflow-hidden rounded-full bg-line forced-colors:border">
        <Base.Indicator
          className={cn(
            "rounded-full bg-primary transition-[width] duration-300 forced-colors:bg-[Highlight]",
            // Standing still it would look like a part that is done, so then it is all of it, but pale.
            "data-indeterminate:absolute data-indeterminate:inset-y-0 data-indeterminate:w-2/5 data-indeterminate:animate-waiting motion-reduce:data-indeterminate:inset-x-0 motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-none motion-reduce:data-indeterminate:opacity-40",
          )}
        />
      </Base.Track>
    </Base.Root>
  );
};
