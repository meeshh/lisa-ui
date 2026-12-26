"use client";
import { type ComponentProps, type KeyboardEvent, type PointerEvent, useRef } from "react";
import { cn } from "./cn.tsx";

export interface ResizeHandleProps extends Omit<ComponentProps<"div">, "children" | "role"> {
  /** What it changes, such as "Width of the menu". */
  "aria-label": string;
  /** How wide the part is, in pixels. */
  value: number;
  onValueChange: (value: number) => void;
  min: number;
  max: number;
  /** The edge of the part it is on. At the start, dragging towards the start makes it wider. */
  side?: "start" | "end";
  /** How far an arrow goes; with Shift, five times as far. */
  step?: number;
  /** The only widths there are. It goes to the nearest of them. */
  stops?: readonly number[];
  /** Where a double click goes. */
  resetValue?: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const nearest = (stops: readonly number[], value: number) =>
  stops.reduce((best, stop) => (Math.abs(stop - value) < Math.abs(best - value) ? stop : best));

/** The next of the stops; `way` is 1 for wider. */
function nextStop(stops: readonly number[], value: number, way: 1 | -1) {
  const beyond = stops.filter((stop) => (stop - value) * way > 0);
  return beyond.length ? nearest(beyond, value) : value;
}

/**
 * Changes how wide a part of the page is, by dragging or with the arrows. It stands in that part,
 * which is `relative`, on the edge that moves. The app keeps the width.
 */
export function ResizeHandle({
  value,
  onValueChange,
  min,
  max,
  side = "end",
  step = 10,
  stops,
  resetValue,
  className,
  onKeyDown,
  ...props
}: ResizeHandleProps) {
  const from = useRef<{ x: number; width: number } | null>(null);
  const set = (to: number) => {
    const next = Math.round(clamp(stops?.length ? nearest(stops, to) : to, min, max));
    if (next !== value) onValueChange(next);
  };
  /** 1 where going to the right makes the part wider. */
  const toTheRight = (handle: HTMLElement) =>
    (getComputedStyle(handle).direction === "rtl") === (side === "start") ? 1 : -1;
  const end = () => {
    from.current = null;
  };
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const wider = toTheRight(event.currentTarget);
    const go = (way: 1 | -1) =>
      stops ? nextStop(stops, value, way) : value + way * step * (event.shiftKey ? 5 : 1);
    const keys: Record<string, () => number> = {
      ArrowRight: () => go(wider),
      ArrowLeft: () => go(wider === 1 ? -1 : 1),
      Home: () => min,
      End: () => max,
    };
    const to = keys[event.key];
    if (!to) return;
    event.preventDefault();
    set(to());
  };
  return (
    // biome-ignore lint/a11y/useSemanticElements: a separator that takes focus is how a handle for sizes is told
    <div
      role="separator"
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      tabIndex={0}
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0) return;
        event.preventDefault();
        // It may be drawn narrower than the app has it, where there is no more room.
        const drawn = event.currentTarget.parentElement?.offsetWidth ?? value;
        from.current = { x: event.clientX, width: Math.min(value, drawn) };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        if (!from.current) return;
        const moved = event.clientX - from.current.x;
        set(from.current.width + moved * toTheRight(event.currentTarget));
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onDoubleClick={() => resetValue !== undefined && set(resetValue)}
      onKeyDown={onKey}
      className={cn(
        "group absolute top-1/2 z-10 grid h-16 w-2 -translate-y-1/2 cursor-col-resize touch-none place-items-center rounded-full pointer-coarse:w-6",
        side === "start" ? "start-0" : "end-0",
        className,
      )}
      {...props}
    >
      <span className="h-10 w-1 rounded-full bg-field transition-colors group-hover:bg-soft group-active:bg-primary" />
    </div>
  );
}
