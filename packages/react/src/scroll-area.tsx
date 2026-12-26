"use client";
import { ScrollArea as Base } from "@base-ui/react/scroll-area";
import { type ComponentProps, type PointerEvent, type ReactNode, useState } from "react";
import { cn } from "./cn.tsx";

export interface ScrollAreaProps
  extends Omit<ComponentProps<typeof Base.Viewport>, "className" | "style" | "children"> {
  orientation?: "vertical" | "horizontal" | "both";
  /** Of the whole: how high it is, and where it stands. */
  className?: string;
  /** Of what scrolls, such as the room around it. */
  contentClassName?: string;
  children: ReactNode;
}
type Axis = "x" | "y";

/** How close to the edge the pointer has to be to see the bar. */
const NEAR = 14;
const OVERFLOW = { vertical: "hidden scroll", horizontal: "scroll hidden", both: "scroll" };

function nearestEdge(event: PointerEvent<HTMLElement>): Axis | null {
  const box = event.currentTarget.getBoundingClientRect();
  const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
  if ((rtl ? event.clientX - box.left : box.right - event.clientX) < NEAR) return "y";
  return box.bottom - event.clientY < NEAR ? "x" : null;
}

const Bar = ({ axis, near }: { axis: Axis; near: boolean }) => (
  <Base.Scrollbar
    orientation={axis === "y" ? "vertical" : "horizontal"}
    data-near={near || undefined}
    className={cn(
      // It lies over the content, which stays in use under it while it can't be seen.
      "group/bar pointer-events-none absolute z-30 flex p-[3px] opacity-0 transition-opacity delay-500 duration-200",
      "data-near:opacity-100 data-near:delay-0 data-scrolling:opacity-100 data-scrolling:delay-0",
      axis === "y" ? "w-3" : "h-3 flex-col",
    )}
  >
    <Base.Thumb
      className={cn(
        "relative rounded-full bg-soft/55 group-data-near/bar:pointer-events-auto group-data-scrolling/bar:pointer-events-auto hover:bg-soft/85 active:bg-soft/85 forced-colors:bg-[CanvasText]",
        // Easier to take hold of than it looks.
        "before:absolute before:-inset-1",
        axis === "y" ? "min-h-10 w-full" : "h-full min-w-10",
      )}
    />
  </Base.Scrollbar>
);

/**
 * A part that scrolls, with a bar that floats over it instead of taking room. It shows while something
 * scrolls, or while the pointer is at the edge where it belongs. The keyboard can go into it, so it
 * needs an `aria-label` where it isn't clear what it is.
 *
 * Its props are those of what scrolls, such as `ref`, `onScroll` and `render`; `className` is that of
 * the whole.
 */
export function ScrollArea({
  orientation = "vertical",
  className,
  contentClassName,
  children,
  ...props
}: ScrollAreaProps) {
  const [near, setNear] = useState<Axis | null>(null);
  return (
    <Base.Root
      onPointerMove={(event) => {
        // Not while something is dragged, this bar included.
        if (!event.buttons && event.pointerType !== "touch") setNear(nearestEdge(event));
      }}
      onPointerLeave={() => setNear(null)}
      className={cn("relative flex min-h-0 min-w-0 flex-col overflow-clip", className)}
    >
      <Base.Viewport
        role={props["aria-label"] && !props.render ? "region" : undefined}
        style={{ overflow: OVERFLOW[orientation] }}
        className="min-h-0 flex-1 rounded-[inherit] focus-visible:-outline-offset-2"
        {...props}
      >
        {/* Never wider than the area, unless it scrolls that way. */}
        <Base.Content
          style={{ minWidth: orientation === "vertical" ? 0 : "fit-content" }}
          className={contentClassName}
        >
          {children}
        </Base.Content>
      </Base.Viewport>
      {orientation === "horizontal" ? null : <Bar axis="y" near={near === "y"} />}
      {orientation === "vertical" ? null : <Bar axis="x" near={near === "x"} />}
    </Base.Root>
  );
}
