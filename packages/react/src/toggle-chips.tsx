"use client";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Check } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "./cn.tsx";
import { Directed } from "./internal/direction.tsx";

export interface ToggleChip {
  value: string;
  label: string;
  disabled?: boolean;
}
export interface ToggleChipsProps
  extends Omit<
    ComponentProps<"div">,
    "value" | "defaultValue" | "onChange" | "children" | "className" | "ref"
  > {
  /** What they are about. */
  "aria-label"?: string;
  options: readonly ToggleChip[];
  /** Those that are on, in the order of `options`. */
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Any number of a few, such as days or filters. They are one stop for Tab, and the arrows go through
 * them. Needs an `aria-label` or `aria-labelledby`.
 */
export const ToggleChips = ({ options, onValueChange, className, ...props }: ToggleChipsProps) => (
  <Directed>
    {(ref) => (
      <ToggleGroup
        ref={ref}
        multiple
        onValueChange={(on: string[]) =>
          onValueChange(options.map(({ value }) => value).filter((value) => on.includes(value)))
        }
        className={cn("flex flex-wrap gap-1.5", className)}
        {...props}
      >
        {options.map(({ value, label, disabled = false }) => (
          <Toggle
            key={value}
            value={value}
            disabled={disabled}
            // Room for the tick on both sides, so that the word stays where it is.
            className="group/chip relative h-7 rounded-full border border-field bg-surface px-6 whitespace-nowrap transition-colors hover:bg-raised data-disabled:opacity-45 data-pressed:border-primary data-pressed:bg-primary-fill data-pressed:text-on-primary data-pressed:hover:bg-primary-hover pointer-coarse:h-10 forced-colors:data-pressed:border-[Highlight]"
          >
            <Check
              aria-hidden
              strokeWidth={3}
              className="absolute start-2 top-1/2 size-3 -translate-y-1/2 opacity-0 group-data-pressed/chip:opacity-100"
            />
            {label}
          </Toggle>
        ))}
      </ToggleGroup>
    )}
  </Directed>
);
