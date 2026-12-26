"use client";
import { Slider as Base } from "@base-ui/react/slider";
import { cn } from "./cn.tsx";
import { Directed } from "./internal/direction.tsx";
import { useControl } from "./internal/frame.ts";

export interface SliderProps {
  /** Its name, where it isn't in a `FormControl`. */
  "aria-label"?: string | undefined;
  "aria-labelledby"?: string | undefined;
  value: number;
  /** While it moves. */
  onValueChange: (value: number) => void;
  /** Once it was let go, such as to save it. */
  onValueCommitted?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** How far Page Up and Page Down go. */
  largeStep?: number;
  /** Shows the value behind it. */
  showValue?: boolean;
  /** The value in words, such as "20 minutes", to see and to hear. */
  valueText?: (value: number) => string;
  disabled?: boolean;
  /** Its name in a form that is sent. */
  name?: string;
  className?: string;
}

/** A number between two ends, where about right is enough. An exact one is a `NumberInput`. */
export function Slider({
  "aria-label": label,
  "aria-labelledby": labelledBy,
  value,
  onValueChange,
  onValueCommitted,
  showValue = false,
  valueText = String,
  className,
  ...props
}: SliderProps) {
  const { control } = useControl();
  return (
    <Directed>
      {(ref) => (
        <Base.Root
          ref={ref}
          value={value}
          onValueChange={(next: number) => onValueChange(next)}
          onValueCommitted={(next: number) => onValueCommitted?.(next)}
          thumbAlignment="edge"
          className={cn(
            "flex w-full min-w-0 items-center gap-3",
            control && "px-(--cell)",
            className,
          )}
          {...props}
        >
          <Base.Control className="flex h-8 min-w-0 flex-1 cursor-pointer touch-none items-center select-none data-disabled:cursor-default data-disabled:opacity-45 pointer-coarse:h-11">
            <Base.Track className="h-[4px] w-full rounded-full bg-field forced-colors:bg-[ButtonText]">
              <Base.Indicator className="rounded-full bg-primary forced-colors:bg-[Highlight]" />
              <Base.Thumb
                {...(label ? { "aria-label": label } : {})}
                {...(labelledBy ? { "aria-labelledby": labelledBy } : {})}
                getAriaValueText={(_, now) => valueText(now)}
                className={cn(
                  "size-[16px] rounded-full border-2 border-primary bg-surface transition-colors hover:bg-raised forced-colors:bg-[ButtonText]",
                  // The frame of a `FormControl` has the ring.
                  !control &&
                    "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary",
                )}
              />
            </Base.Track>
          </Base.Control>
          {showValue ? (
            <Base.Value className="min-w-8 shrink-0 text-end tabular-nums data-disabled:text-soft">
              {() => <bdi>{valueText(value)}</bdi>}
            </Base.Value>
          ) : null}
        </Base.Root>
      )}
    </Directed>
  );
}
