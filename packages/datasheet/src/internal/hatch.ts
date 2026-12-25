import { type RefObject, useEffect, useLayoutEffect } from "react";

/**
 * The lines of a locked cell. All cells show parts of one pattern, so that a line goes on in the
 * next cell: `useHatch` says where in it each one is. Counted from the edge of the border, under
 * which the pattern goes on as well. All that is in the cell is faint, its icons and signs too.
 */
export const HATCH =
  "text-[color-mix(in_oklch,var(--soft)_73%,transparent)] [--sign:currentColor] bg-origin-border bg-size-[var(--hatch,8px)_var(--hatch,8px)] bg-position-[var(--hatch-x,0)_var(--hatch-y,0)] bg-[image:linear-gradient(135deg,var(--hatch-line)_12.5%,transparent_12.5%_50%,var(--hatch-line)_50%_62.5%,transparent_62.5%)] [--hatch-line:color-mix(in_oklch,var(--soft)_14%,transparent)]";

const SIZE = 8;
const LOCKED = "td[data-sheet-locked]";

/** Where a cell begins on the screen, from the left. A pinned one counts where it is before anything scrolls. */
const leftOf = (cell: HTMLElement, box: DOMRect, sheet: DOMRect) => {
  const { position, insetInlineStart, insetInlineEnd, direction } = getComputedStyle(cell);
  if (position !== "sticky") return box.left;
  const atStart = cell.style.insetInlineStart !== "";
  const offset = Number.parseFloat(atStart ? insetInlineStart : insetInlineEnd) || 0;
  return atStart === (direction === "ltr") ? sheet.left + offset : sheet.right - offset - box.width;
};

const align = (table: HTMLTableElement) => {
  const cells = [...table.querySelectorAll<HTMLElement>(LOCKED)];
  if (!cells.length) return;
  // Whole pixels of the screen, as the browser draws the cells: half ones would blur the lines.
  const ratio = window.devicePixelRatio || 1;
  const snap = (length: number) => Math.round(length * ratio) / ratio;
  const size = snap(SIZE);
  const sheet = table.getBoundingClientRect();
  // All is measured before anything changes, or the browser would lay out again for each cell.
  const places = cells.map((cell) => {
    const box = cell.getBoundingClientRect();
    const across = snap(leftOf(cell, box, sheet)) - snap(sheet.left);
    const down = snap(box.top) - snap(sheet.top);
    return [across, down].map((at) => `${-(at % size)}px`);
  });
  table.style.setProperty("--hatch", `${size}px`);
  for (const [at, cell] of cells.entries()) {
    cell.style.setProperty("--hatch-x", places[at]?.[0] ?? "0");
    cell.style.setProperty("--hatch-y", places[at]?.[1] ?? "0");
  }
};

/** Keeps the lines of locked cells in line, whatever moves or changes its size. */
export const useHatch = (table: RefObject<HTMLTableElement | null>) => {
  useLayoutEffect(() => {
    if (table.current) align(table.current);
  });
  useEffect(() => {
    const sheet = table.current;
    if (!sheet) return;
    const again = () => align(sheet);
    const sizes = new ResizeObserver(again);
    sizes.observe(sheet);
    // Rows may change without the sheet around them. Comes before the browser paints.
    const changes = new MutationObserver(again);
    changes.observe(sheet, {
      ...{ childList: true, characterData: true, subtree: true },
      attributeFilter: ["data-sheet-locked"],
    });
    return () => {
      sizes.disconnect();
      changes.disconnect();
    };
  }, [table]);
};
