"use client";
import { Field } from "@base-ui/react/field";
import { type ReactNode, use } from "react";
import { cn } from "./cn.tsx";
import { CELL, InControl, InGroup } from "./internal/frame.ts";

export interface FormControlProps {
  /** The name of the field. */
  label: string;
  /** What helps to fill it in, under the control. An error takes its place. */
  helperText?: ReactNode;
  /** What is wrong with it. */
  error?: ReactNode;
  /** Marks it as wrong without words, where something else says what it is. */
  invalid?: boolean | undefined;
  disabled?: boolean | undefined;
  /**
   * Where the label stands. `auto`: text says what it is with its placeholder; numbers, dates and
   * choices are never empty, so theirs stands before the value. `inline`: always before the value.
   * `above`: always in sight, over the control.
   */
  labelPlacement?: "auto" | "inline" | "above" | undefined;
  /** One control: `TextInput`, `TextArea`, `NumberInput`, `Select`. */
  children: ReactNode;
  className?: string | undefined;
}

// The ring is a layer of its own: a rounded cell would bend the lines between the fields. It lies on
// the lines around the field, never beside them, or there would be two.
const RING =
  "relative after:pointer-events-none after:absolute after:-inset-px after:z-1 after:border-2 after:border-transparent after:transition-colors";

/** Names a control, says what helps and what is wrong, and ties all of that to it. */
export function FormControl({
  label,
  helperText,
  error,
  invalid = false,
  disabled = false,
  labelPlacement = "auto",
  children,
  className,
}: FormControlProps) {
  const grouped = use(InGroup);
  const wrong = Boolean(error) || invalid;
  const above = labelPlacement === "above";
  const note = "-mt-1.5 px-(--cell) pb-2 text-[0.9em]";
  return (
    <Field.Root
      invalid={wrong}
      disabled={disabled}
      title={label}
      data-cell={grouped || undefined}
      className={cn(
        RING,
        // While its list or calendar is open, the keyboard is in there.
        "min-w-0 focus-within:after:border-primary has-data-popup-open:after:border-primary",
        grouped
          ? [CELL, "after:rounded-(--corners)"]
          : "rounded-lg border border-field bg-surface after:rounded-lg",
        wrong && "after:border-danger",
        className,
      )}
    >
      <div className={cn("group/control", above ? "block" : "flex items-center")}>
        <Field.Label
          className={cn(
            "text-soft",
            above ? "block px-(--cell) pt-2 text-[0.9em]" : "min-w-0 truncate ps-(--cell)",
            // Its placeholder says it already.
            labelPlacement === "auto" && "group-has-data-text/control:sr-only",
          )}
        >
          {label}
        </Field.Label>
        <div
          className={cn(
            "flex-1",
            above
              ? "*:[input,button]:h-8"
              : "min-w-16 shrink-0 [--cell:0.75rem] group-has-data-text/control:min-w-0 group-has-data-text/control:shrink group-has-data-text/control:[--cell:inherit]",
          )}
        >
          <InControl value={{ label: labelPlacement === "auto" ? label : "" }}>
            {children}
          </InControl>
        </div>
      </div>
      {error ? (
        <Field.Error match className={cn(note, "text-danger")}>
          {error}
        </Field.Error>
      ) : helperText ? (
        <Field.Description className={cn(note, "text-soft")}>{helperText}</Field.Description>
      ) : null}
    </Field.Root>
  );
}
