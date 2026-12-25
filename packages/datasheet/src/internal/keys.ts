import type { KeyboardEvent } from "react";
import { CELL, cellsIn, onCellKey, ROW } from "./typing.ts";

const HEAD = "th[data-sheet-column]";
const all = (root: Element, selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];
const levelOf = (row: Element) => Number(row.getAttribute("aria-level") ?? 1);

/** One stop for Tab: the row somebody was last in, or the first. */
export const keepOneStop = (table: HTMLElement, at?: HTMLElement) => {
  const rows = all(table, ROW);
  const stop = at ?? rows.find((row) => row.tabIndex === 0) ?? rows[0];
  for (const row of rows) row.tabIndex = row === stop ? 0 : -1;
};

const go = (event: KeyboardEvent, to: HTMLElement | undefined | null) => {
  event.preventDefault();
  to?.focus();
};
const parentOf = (rows: HTMLElement[], row: HTMLElement) =>
  rows.slice(0, rows.indexOf(row)).findLast((one) => levelOf(one) < levelOf(row));

/** What the arrow to the end does, and to the start: open, go in, close, go out. */
const sideways = (
  event: KeyboardEvent,
  rows: HTMLElement[],
  row: HTMLElement,
  inwards: boolean,
) => {
  const open = row.getAttribute("aria-expanded");
  const toggle = row.querySelector<HTMLElement>("[data-sheet-toggle]");
  if (toggle && open === String(!inwards)) {
    event.preventDefault();
    return toggle.click();
  }
  if (!inwards) return go(event, parentOf(rows, row));
  const next = rows[rows.indexOf(row) + 1];
  if (next && levelOf(next) > levelOf(row)) go(event, next);
};

const inRow = (event: KeyboardEvent, table: HTMLElement, row: HTMLElement, rtl: boolean) => {
  const rows = all(table, ROW);
  const at = rows.indexOf(row);
  switch (event.key) {
    // Enter only when the row has nothing else to do with it.
    case "Enter":
    case "F2": {
      const [first] = cellsIn(row);
      return first && go(event, first);
    }
    case "ArrowDown":
      return go(event, rows[at + 1]);
    case "ArrowUp":
      return go(event, rows[at - 1] ?? all(table, HEAD)[0]);
    case "Home":
      return go(event, rows[0]);
    case "End":
      return go(event, rows.at(-1));
    case "ArrowRight":
    case "ArrowLeft":
      return sideways(event, rows, row, (event.key === "ArrowRight") !== rtl);
  }
};

const inHead = (
  event: KeyboardEvent,
  table: HTMLElement,
  head: HTMLElement,
  rtl: boolean,
  resize: (column: string, by: number | null) => void,
) => {
  const column = head.dataset.sheetColumn ?? "";
  const side = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (event.key === "ArrowDown") return go(event, all(table, ROW)[0]);
  if (event.key === "Enter") {
    event.preventDefault();
    return resize(column, null);
  }
  if (!side) return;
  const by = rtl ? -side : side;
  if (event.shiftKey) {
    event.preventDefault();
    return resize(column, by * 10);
  }
  const heads = all(table, HEAD);
  go(event, heads[heads.indexOf(head) + by]);
};

/**
 * The keys of a treegrid, as long as the row itself has the keyboard and not something in it. From
 * the first row the arrow goes up into the header, where Shift with an arrow changes the width.
 * In a cell the keys are those of `onCellKey`.
 */
export const onSheetKey = (
  event: KeyboardEvent<HTMLElement>,
  resize: (column: string, by: number | null) => void,
  onEnd?: (rowId: string) => void,
) => {
  const at = event.target;
  if (!(at instanceof HTMLElement) || event.metaKey || event.ctrlKey || event.altKey) return;
  if (at instanceof HTMLInputElement && at.matches(CELL)) return onCellKey(event, at, onEnd);
  const table = event.currentTarget;
  const rtl = getComputedStyle(table).direction === "rtl";
  if (at.matches(ROW)) inRow(event, table, at, rtl);
  else if (at.matches(HEAD)) inHead(event, table, at, rtl, resize);
};
