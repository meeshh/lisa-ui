"use client";
import { Select as BaseSelect } from "@base-ui/react/select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import type { ComponentProps, KeyboardEvent } from "react";
import { cn } from "./cn.tsx";
import { useControl } from "./internal/frame.ts";

export interface SelectOption {
  value: string;
  /** What people read. */
  label: string;
  /** A word more about it, which only the open list shows. */
  note?: string;
}

export interface SelectProps
  extends Omit<ComponentProps<"button">, "value" | "onChange" | "children" | "type"> {
  options: readonly SelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  /** Shown while the value is none of the options. */
  placeholder?: string;
  /** Only the text and its arrow, for a choice inside something else. */
  bare?: boolean;
  /** For the list; `className` is the button's. */
  popupClassName?: string;
}

const STEP = "flex h-6 w-full items-center justify-center text-soft [&_svg]:size-4";

/** Mod+Enter belongs to the form or page: it saves or takes the next step. */
const leaveModEnter = (event: KeyboardEvent & { preventBaseUIHandler?: () => void }) => {
  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) event.preventBaseUIHandler?.();
};

/** One of a few. Letters find a choice, as in the browser's own. */
export function Select({
  options,
  value,
  onValueChange,
  placeholder = "Choose",
  bare = false,
  disabled = false,
  className,
  popupClassName,
  ...props
}: SelectProps) {
  const { className: look } = useControl();
  const chosen = options.find((option) => option.value === value);
  return (
    <BaseSelect.Root
      items={options}
      value={chosen ? value : null}
      disabled={disabled}
      modal={false}
      onValueChange={(next) => next !== null && onValueChange(next)}
    >
      <BaseSelect.Trigger
        {...props}
        onKeyDown={leaveModEnter}
        className={cn(
          !bare && look,
          "flex min-w-0 items-center justify-between gap-2 text-start",
          className,
        )}
      >
        <span className={cn("min-w-0 truncate", !chosen && "text-soft")}>
          <bdi>{chosen?.label ?? placeholder}</bdi>
        </span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-soft" />
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          align={bare ? "start" : "end"}
          alignItemWithTrigger={false}
          sideOffset={4}
          collisionPadding={8}
          className="z-(--layer-popup,50) outline-none"
        >
          <BaseSelect.Popup
            className={cn(
              "flex max-h-[min(22rem,var(--available-height))] max-w-[min(28rem,calc(100vw-1rem))] min-w-[max(10rem,var(--anchor-width))] flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-popup outline-none",
              popupClassName,
            )}
          >
            <BaseSelect.ScrollUpArrow className={STEP}>
              <ChevronUp aria-hidden />
            </BaseSelect.ScrollUpArrow>
            <BaseSelect.List className="min-h-0 overflow-y-auto p-1">
              {options.map(({ value: key, label, note }) => (
                <BaseSelect.Item
                  key={key}
                  value={key}
                  label={label}
                  className="flex min-h-8 cursor-pointer items-center gap-3 rounded-sm px-2 py-1 outline-none select-none data-highlighted:bg-raised data-selected:font-medium pointer-coarse:min-h-11"
                >
                  <BaseSelect.ItemText className={cn("break-words", note ? "min-w-8" : "min-w-0")}>
                    <bdi>{label}</bdi>
                  </BaseSelect.ItemText>
                  {note ? <span className="font-normal text-soft">{note}</span> : null}
                  <span className="ms-auto grid size-4 shrink-0 place-items-center text-primary">
                    <BaseSelect.ItemIndicator>
                      <Check aria-hidden className="size-4" />
                    </BaseSelect.ItemIndicator>
                  </span>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
            <BaseSelect.ScrollDownArrow className={STEP}>
              <ChevronDown aria-hidden />
            </BaseSelect.ScrollDownArrow>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
