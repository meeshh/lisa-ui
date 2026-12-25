import type { KeyboardEvent } from "react";

export const CELL = "[data-sheet-cell]:not(:disabled)";
export const ROW = "tr[data-sheet-row]";

export const cellsIn = (root: Element) => [...root.querySelectorAll<HTMLElement>(CELL)];
const inColumn = (table: Element, column: string) =>
  cellsIn(table).filter((one) => one.dataset.sheetCell === column);

/** The arrows stay in the text until they are at its edge, or all of it is selected. */
const leavesText = (input: HTMLElement, toTheRight: boolean) => {
  if (!(input instanceof HTMLInputElement) || input.type === "checkbox") return true;
  // A date goes from its day to its month with them.
  if (input.selectionStart === null) return false;
  const { selectionStart: start, selectionEnd: end, value } = input;
  if (start === 0 && end === value.length) return true;
  const last = toTheRight !== (getComputedStyle(input).direction === "rtl");
  return start === end && start === (last ? value.length : 0);
};

const nextTo = (event: KeyboardEvent, table: Element, from: HTMLElement) => {
  const column = from.dataset.sheetCell ?? "";
  const down = { Enter: event.shiftKey ? -1 : 1, ArrowDown: 1, ArrowUp: -1 }[event.key];
  // They change the day of a date.
  const date = from instanceof HTMLInputElement && from.type === "date";
  if (down && !(date && event.key !== "Enter")) {
    const cells = inColumn(table, column);
    return { to: cells[cells.indexOf(from) + down] };
  }
  const right = event.key === "ArrowRight";
  if ((!right && event.key !== "ArrowLeft") || event.shiftKey || !leavesText(from, right)) return;
  const cells = cellsIn(from.closest(ROW) ?? table);
  const forward = right !== (getComputedStyle(table).direction === "rtl");
  return { to: cells[cells.indexOf(from) + (forward ? 1 : -1)] };
};

const CHOICE = `button${CELL}`;
/** On a choice the arrows go on, and only Enter, Space or a letter is its own. */
export const onChoiceKey = (event: KeyboardEvent<HTMLElement>) => {
  const at = event.target;
  if (!(at instanceof HTMLElement) || !at.matches(CHOICE)) return;
  if (event.altKey || event.metaKey || event.ctrlKey || !event.key.startsWith("Arrow")) return;
  event.stopPropagation();
  onCellKey(event, at);
};
/** Enter and the arrows go from cell to cell, as in a spreadsheet, and Escape back to the row. */
export const onCellKey = (
  event: KeyboardEvent<HTMLElement>,
  from: HTMLElement,
  onEnd?: (rowId: string) => void,
) => {
  // Enter also ends a word in Japanese or Chinese.
  if (event.nativeEvent.isComposing) return;
  // It opens a choice.
  if (event.key === "Enter" && from.matches(CHOICE)) return;
  const row = from.closest<HTMLElement>(ROW);
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    return row?.focus();
  }
  const next = nextTo(event, event.currentTarget, from);
  if (!next) return;
  event.preventDefault();
  if (next.to) next.to.focus();
  else if (event.key === "Enter" && !event.shiftKey) onEnd?.(row?.dataset.rowId ?? "");
};

export interface PastedCell {
  row: string;
  column: string;
  text: string;
}
/** A spreadsheet puts a cell with a line break or a quote in it between quotes. */
const readCells = (text: string) => {
  const rows: string[][] = [[]];
  const cell = /("(?:[^"]|"")*"(?=[\t\r\n]|$)|[^\t\r\n]*)(\t|\r?\n|$)/g;
  for (const [all, value = "", end] of text.replace(/\r?\n$/, "").matchAll(cell)) {
    if (!all) break;
    const quoted = value.length > 1 && value.startsWith('"') && value.endsWith('"');
    rows.at(-1)?.push((quoted ? value.slice(1, -1).replaceAll('""', '"') : value).trim());
    if (end && end !== "\t") rows.push([]);
  }
  // A last row that ends in an empty cell has nothing after its tab.
  if (text.replace(/\r?\n$/, "").endsWith("\t")) rows.at(-1)?.push("");
  return rows;
};
/**
 * Where each copied cell goes, starting from one. A locked cell keeps its place, so that the others
 * don't move over, and what was meant for it is left out. Null for a single text.
 */
export const placePasted = (
  table: Element,
  from: HTMLElement,
  columns: readonly string[],
  text: string,
): PastedCell[] | null => {
  if (!/\t|\n./.test(text)) return null;
  const rows = [...table.querySelectorAll<HTMLElement>(`${ROW}:not([data-heading])`)];
  const start = rows.indexOf(from.closest<HTMLElement>(ROW) as HTMLElement);
  const first = columns.indexOf(from.dataset.sheetCell ?? "");
  if (start < 0 || first < 0) return null;
  return readCells(text).flatMap((values, down) => {
    const row = rows[start + down];
    const open = new Set(row ? cellsIn(row).map((one) => one.dataset.sheetCell) : []);
    return values.flatMap((value, over) => {
      const column = columns[first + over];
      const id = row?.dataset.rowId;
      return id && column && open.has(column) ? [{ row: id, column, text: value }] : [];
    });
  });
};
