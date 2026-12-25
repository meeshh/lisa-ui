"use client";
import { type ReactNode, use } from "react";
import { cn } from "./cn.tsx";
import { CELL, Filled, InGroup } from "./internal/frame.ts";

interface Part {
  className?: string | undefined;
  children: ReactNode;
}

/**
 * Rounds the ring of a field only where the field is in a corner of the frame. Which one that is
 * changes with the width and with rows that come and go, so it is measured.
 */
const fitCorners = (frame: HTMLElement) => {
  // A form that fills a panel has the corners of the panel.
  const box = (frame.closest("[data-fill]") ?? frame).getBoundingClientRect();
  const near = (a: number, b: number) => Math.abs(a - b) < 2.5;
  for (const cell of frame.querySelectorAll<HTMLElement>("[data-cell]")) {
    const at = cell.getBoundingClientRect();
    const [top, bottom] = [near(at.top, box.top), near(at.bottom, box.bottom)];
    const [left, right] = [near(at.left, box.left), near(at.right, box.right)];
    const corners = [top && left, top && right, bottom && right, bottom && left];
    cell.style.setProperty(
      "--corners",
      corners.map((is) => (is ? "var(--corner, var(--radius-lg))" : "0")).join(" "),
    );
  }
};
const watchCorners = (frame: HTMLDivElement | null) => {
  if (!frame) return;
  const fit = () => fitCorners(frame);
  const observer = new ResizeObserver(fit);
  observer.observe(frame);
  frame.addEventListener("focusin", fit);
  return () => {
    observer.disconnect();
    frame.removeEventListener("focusin", fit);
  };
};

/**
 * Fields that belong together: they touch, with a line between them, in one frame, or in none where
 * they fill a panel (`Fill`). Columns are given as classes, or per part with a `FieldRow`.
 */
export const FieldGroup = ({ className, children }: Part) => (
  <InGroup value={true}>
    <div
      ref={watchCorners}
      className={cn(
        "relative grid min-w-0 grid-cols-[minmax(0,1fr)] overflow-clip p-px",
        // Its line lies over the cells instead of around them, so that the ring of a field covers it.
        "after:pointer-events-none after:absolute after:inset-0 after:border",
        // Filling a panel, it only hides the lines of the cells at the edge.
        use(Filled)
          ? "after:border-surface"
          : "rounded-lg bg-surface after:rounded-lg after:border-field",
        className,
      )}
    >
      {children}
    </div>
  </InGroup>
);
export const FieldRow = ({ className, children }: Part) => (
  <div className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)]", className)}>{children}</div>
);
/** Something else in the frame, such as a list of quantities. */
export const FieldCell = ({ className, children }: Part) => (
  <div className={cn(CELL, "min-w-0 px-(--cell) py-2.5", className)}>{children}</div>
);

/**
 * Where a form runs to the edges of what it is in: `FieldGroup` has no frame of its own there. Its
 * parts, with text and buttons in a `FillPart`, have a line between them.
 */
export const Fill = ({ className, children }: Part) => (
  <Filled value={true}>
    <div className={cn("divide-y divide-line [--cell:1.25rem]", className)}>{children}</div>
  </Filled>
);
/** Fields have their frame in here again, also in a `Fill`, such as in a drawer opened from it. */
export const Framed = ({ children }: { children: ReactNode }) => (
  <Filled value={false}>{children}</Filled>
);
/** Text and buttons in a `Fill`. Elsewhere it takes no room of its own. */
export const FillPart = ({ className, children }: Part) => (
  <div className={cn(use(Filled) && "px-(--cell) py-4", className)}>{children}</div>
);
