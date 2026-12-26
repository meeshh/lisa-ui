"use client";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn.tsx";
import { Directed } from "./internal/direction.tsx";
import { useControl } from "./internal/frame.ts";
import { Tooltip } from "./tooltip.tsx";

export interface Segment {
  value: string;
  /** What people read, or hear where only the icon shows. */
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}
export interface SegmentedControlProps
  extends Omit<
    ComponentProps<"div">,
    "value" | "defaultValue" | "onChange" | "children" | "className" | "ref"
  > {
  options: readonly Segment[];
  value: string;
  onValueChange: (value: string) => void;
  /** Shows only the icons. Each then needs one, and its label is in a tooltip. */
  iconOnly?: boolean;
  disabled?: boolean;
  /** Its name in a form that is sent. */
  name?: string;
  className?: string;
}

const Option = ({ option, iconOnly }: { option: Segment; iconOnly: boolean }) => {
  const { value, label, icon, disabled = false } = option;
  const segment = (
    <Radio.Root
      value={value}
      disabled={disabled}
      aria-label={iconOnly ? label : undefined}
      className={cn(
        "relative flex h-7 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border border-transparent px-2.5 whitespace-nowrap text-soft transition-colors hover:text-ink pointer-coarse:h-10 [&_svg]:size-4 [&_svg]:shrink-0",
        "data-checked:border-field data-checked:bg-surface data-checked:font-medium data-checked:text-ink forced-colors:data-checked:border-[Highlight]",
        "data-disabled:cursor-default data-disabled:opacity-45 data-disabled:hover:text-soft",
        iconOnly && "min-w-8 px-0 pointer-coarse:min-w-10",
      )}
    >
      {icon}
      {iconOnly ? null : (
        // As wide as when it is chosen, so that nothing moves.
        <span
          data-label={label}
          className="grid min-w-0 after:invisible after:h-0 after:overflow-hidden after:font-medium after:content-[attr(data-label)]"
        >
          <span className="truncate text-center">{label}</span>
        </span>
      )}
    </Radio.Root>
  );
  return iconOnly ? <Tooltip content={label}>{segment}</Tooltip> : segment;
};

/**
 * One of a few, all in sight. More than about five are a `Select`, and the parts of a page are `Tabs`.
 * Needs an `aria-label` where it isn't in a `FormControl`.
 */
export function SegmentedControl({
  options,
  onValueChange,
  iconOnly = false,
  className,
  ...props
}: SegmentedControlProps) {
  const { control } = useControl();
  return (
    <Directed>
      {(ref) => (
        <RadioGroup
          ref={ref}
          onValueChange={(value: string) => onValueChange(value)}
          className={cn(
            // All as wide as the widest, so that no word is cut while there is room.
            "inline-grid max-w-full auto-cols-fr grid-flow-col rounded-md bg-raised p-0.5",
            // The frame around it has the ring.
            control && "mx-(--cell) my-1 max-w-[calc(100%-2*var(--cell))] *:outline-none",
            className,
          )}
          {...props}
        >
          {options.map((option) => (
            <Option key={option.value} option={option} iconOnly={iconOnly} />
          ))}
        </RadioGroup>
      )}
    </Directed>
  );
}
