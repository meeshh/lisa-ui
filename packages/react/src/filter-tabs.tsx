"use client";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn.tsx";
import { Directed } from "./internal/direction.tsx";
import { filterTabClass, tabListClass } from "./internal/tab-look.ts";

export interface FilterTabsProps
  extends Omit<
    ComponentProps<"div">,
    "value" | "defaultValue" | "onChange" | "children" | "className" | "ref"
  > {
  /** Which one is chosen. The app decides where that is kept, and what the list shows. */
  value: string;
  onValueChange: (value: string) => void;
  /** Its name, such as "Status". */
  "aria-label": string;
  /** A `FilterTab` for each choice. */
  children: ReactNode;
  className?: string;
}
/**
 * One of a few that filters one list, such as by status. The parts of a page are `Tabs`; one of a few in a form is a `SegmentedControl`.
 * They are radios without panels: a screen reader says which is checked, not that it is a tab.
 */
export function FilterTabs({ onValueChange, className, children, ...props }: FilterTabsProps) {
  return (
    <Directed>
      {(ref) => (
        <RadioGroup
          ref={ref}
          onValueChange={(value) => onValueChange(String(value))}
          className={cn(tabListClass, className)}
          {...props}
        >
          {children}
        </RadioGroup>
      )}
    </Directed>
  );
}

export interface FilterTabProps {
  value: string;
  /** Its name. */
  children: ReactNode;
  /** Small behind its name, such as how many are in it. Not read out. */
  hint?: ReactNode;
  disabled?: boolean;
  className?: string;
}
/** One choice of `FilterTabs`. */
export const FilterTab = ({ hint, className, children, ...props }: FilterTabProps) => (
  <Radio.Root className={cn(filterTabClass, className)} {...props}>
    {children}
    {hint ? (
      <span aria-hidden className="ms-1.5 text-[0.8em] text-soft pointer-coarse:hidden">
        {hint}
      </span>
    ) : null}
  </Radio.Root>
);
