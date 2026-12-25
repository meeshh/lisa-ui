"use client";
import { type ComponentProps, useRef } from "react";
import { cn } from "./cn.tsx";

export interface InlineEditProps extends Omit<ComponentProps<"input">, "value" | "onChange"> {
  /** What it is, such as "Title". */
  "aria-label": string;
  value: string;
  onValueChange: (value: string) => void;
}
/**
 * A title that is changed where it stands. Enter is done; Escape, or leaving it empty, brings back
 * what it was.
 */
export function InlineEdit({ value, onValueChange, className, ...props }: InlineEditProps) {
  const before = useRef(value);
  return (
    <input
      dir="auto"
      {...props}
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      onFocus={(event) => {
        before.current = value;
        props.onFocus?.(event);
      }}
      onBlur={(event) => {
        if (!value.trim()) onValueChange(before.current);
        props.onBlur?.(event);
      }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape") onValueChange(before.current);
        if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur();
      }}
      className={cn(
        // Its text stands where a title that can't be changed would.
        "-mx-2 block field-sizing-content h-7 max-w-[calc(100%+1rem)] min-w-8 truncate rounded-md border border-transparent bg-transparent px-[calc(0.5rem-1px)] transition-colors",
        "placeholder:font-normal placeholder:text-soft hover:border-field focus-visible:border-primary focus-visible:outline-1 focus-visible:-outline-offset-1 aria-invalid:border-danger pointer-coarse:h-11",
        className,
      )}
    />
  );
}
