"use client";
import { Field } from "@base-ui/react/field";
import { Popover } from "@base-ui/react/popover";
import { toIso } from "@lisa-ui/utils/dates";
import { CalendarDays } from "lucide-react";
import { type ComponentProps, type KeyboardEvent, useRef, useState } from "react";
import { Button } from "./button.tsx";
import { Calendar, type CalendarProps } from "./calendar.tsx";
import { cn } from "./cn.tsx";
import { useControl } from "./internal/frame.ts";
import { POPUP } from "./internal/popup.ts";

export interface DateInputProps
  extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type">,
    Pick<CalendarProps, "today" | "weekStartsOn" | "locale"> {
  /** `2026-12-31`, or empty. */
  value: string;
  onValueChange: (value: string) => void;
  /** Once somebody is done with it: picked a day or left the field. While typing, a year is 0002. */
  onSettled?: (value: string) => void;
  /** May be left empty, so the calendar can empty it. */
  clearable?: boolean;
  /** Only the date and its button, for a place that has a frame of its own. */
  bare?: boolean;
  labels?: { open: string; calendar: string; today: string; clear: string };
}
const LABELS = { open: "Open calendar", calendar: "Calendar", today: "Today", clear: "Clear" };

/** Fingers get the wheel of their phone when they touch the date, and the calendar by its button. */
const byTouch = () => matchMedia("(pointer: coarse)").matches;
const asksForCalendar = ({ key, altKey }: KeyboardEvent) =>
  key === " " || key === "F4" || (altKey && key === "ArrowDown");

/** A date to type, as the browser has it, with our own calendar under it. */
export function DateInput({
  value,
  onValueChange,
  onSettled,
  onBlur,
  clearable = false,
  bare = false,
  labels = LABELS,
  today = toIso(new Date()),
  weekStartsOn,
  locale,
  className,
  ...props
}: DateInputProps) {
  const { control, className: look } = useControl();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const calendar = useRef<HTMLDivElement>(null);
  /** Opened by a click on the date, typing goes on in the field. */
  const stay = useRef(false);

  const day = () =>
    calendar.current?.querySelector<HTMLElement>("[data-selected] button") ??
    calendar.current?.querySelector<HTMLElement>("[data-today] button") ??
    null;
  const show = (typing: boolean) => {
    stay.current = typing;
    if (!open) setOpen(true);
    else if (!typing) day()?.focus();
  };
  const pick = (next: string) => {
    onValueChange(next);
    onSettled?.(next);
    setOpen(false);
  };
  return (
    <Popover.Root
      open={open}
      onOpenChange={(next, { reason, event }) => {
        // A click on the date itself keeps the calendar there.
        const own = event.target instanceof Node && box.current?.contains(event.target);
        if (!next && (reason === "outside-press" || reason === "focus-out") && own) return;
        stay.current = false;
        setOpen(next);
      }}
    >
      <span
        ref={box}
        className={cn("flex items-center", control || bare ? null : "relative w-full", className)}
      >
        <Field.Control
          {...props}
          ref={input}
          type="date"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          onBlur={(event) => {
            onBlur?.(event);
            onSettled?.(event.target.value);
          }}
          onClick={(event) => {
            if (byTouch()) return;
            // Some browsers would open their own calendar.
            event.preventDefault();
            show(true);
          }}
          onKeyDown={(event) => {
            if (!asksForCalendar(event)) return;
            event.preventDefault();
            show(false);
          }}
          className={cn(
            bare ? "min-w-0 bg-transparent outline-none" : look,
            "flex-1",
            !bare && (control ? "pe-1" : "pe-9"),
          )}
        />
        <Popover.Trigger
          ref={button}
          aria-label={labels.open}
          disabled={props.disabled}
          className={cn(
            "grid size-7 shrink-0 place-items-center rounded-md text-soft hover:bg-raised hover:text-ink data-popup-open:text-primary pointer-coarse:size-10",
            !bare && (control ? "me-1.5" : "absolute end-0.5"),
          )}
        >
          <CalendarDays aria-hidden className="size-4" />
        </Popover.Trigger>
      </span>
      <Popover.Portal>
        <Popover.Positioner
          anchor={box}
          align="end"
          sideOffset={4}
          collisionPadding={8}
          className="z-(--layer-popup,50)"
        >
          <Popover.Popup
            ref={calendar}
            aria-label={labels.calendar}
            initialFocus={() => (stay.current ? false : day())}
            finalFocus={() => (byTouch() ? button.current : input.current)}
            className={cn(POPUP, "p-3 text-ink")}
          >
            <Calendar
              value={value}
              onValueChange={pick}
              today={today}
              {...(weekStartsOn === undefined ? {} : { weekStartsOn })}
              {...(locale ? { locale } : {})}
            />
            <div className="mt-2 flex justify-between border-t border-line pt-2">
              <Button size="small" variant="ghost" onClick={() => pick(today)}>
                {labels.today}
              </Button>
              {clearable && value ? (
                <Button size="small" variant="ghost" onClick={() => pick("")}>
                  {labels.clear}
                </Button>
              ) : null}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
