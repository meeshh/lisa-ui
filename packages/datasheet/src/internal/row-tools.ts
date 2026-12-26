import type { KeyboardEvent, PointerEvent, RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import {
  type LevelRow,
  moveRows,
  parentOf,
  type RowMove,
  type RowStep,
  selectRows,
  stepMove,
  topsOf,
  withInside,
} from "../rows.tsx";
import { type Band, dropsAt, type Grab, indentOf, type Landing, landingOf } from "./drop.ts";
import { ROW } from "./typing.ts";

export const ROW_LABELS = {
  /** Where the rows went, said aloud. */
  moved: (
    what: string,
    { at, of, into, left }: { at: number; of: number; into?: string; left?: string },
  ) =>
    `${what} moved${left ? ` out of ${left}` : ""}, now ${at} of ${of}${into ? ` in ${into}` : ""}`,
  stuck: (what: string) => `${what} can't go there`,
  cancelled: (what: string) => `${what} stays where it was`,
  removed: (what: string) => `${what} deleted`,
  kept: (what: string) => `${what} can't be deleted`,
  rows: (count: number) => (count === 1 ? "1 row" : `${count} rows`),
  selected: (count: number) => (count ? `${count} selected` : "Nothing selected"),
  selectAll: "Select all rows",
  select: (name: string) => `Select ${name}`,
  move: (name: string) => `Move ${name}`,
  up: "Move up",
  down: "Move down",
  out: (from?: string) => (from ? `Out of ${from}` : "Out one level"),
  in: (into?: string) => (into ? `Into ${into}` : "Into the row above"),
};

export interface RowToolsOptions {
  /** All rows, also those in closed ones. Needed to move and select. */
  rows?: readonly LevelRow[] | undefined;
  /** Somebody moved rows. `moveRows` does it to a list. Without it, rows stay where they are. */
  onMove?: ((move: RowMove) => void) | undefined;
  /** Whether rows may go there. Otherwise they can go anywhere but into themselves. */
  canMove?: ((move: RowMove) => boolean) | undefined;
  selected?: ReadonlySet<string> | undefined;
  /** Lets people select rows. */
  onSelectedChange?: ((selected: ReadonlySet<string>) => void) | undefined;
  /** Delete on a row, or on the selected ones. `removeRows` does it to a list. */
  onRemove?: ((rows: readonly string[]) => void) | undefined;
  /** Whether these rows may be deleted now. Otherwise all of them can. */
  canRemove?: ((rows: readonly string[]) => boolean) | undefined;
}
export interface Drag {
  moving: ReadonlySet<string>;
  what: string;
  landing: { top: number; start: number; into: string | undefined } | null;
}

const EMPTY: readonly LevelRow[] = [];
const NONE: ReadonlySet<string> = new Set();
/** Less is a click. */
const FAR = 4;
/** This close to the edge it scrolls. */
const EDGE = 44;

const rowsOf = (table: Element) => [...table.querySelectorAll<HTMLElement>(ROW)];
const rowById = (table: Element | null, id: string) =>
  table?.querySelector<HTMLElement>(`${ROW}[data-row-id="${CSS.escape(id)}"]`);
const bandsOf = (table: HTMLTableElement): Band[] => {
  const rows = rowsOf(table);
  const end = table.tBodies[0]?.getBoundingClientRect().bottom ?? 0;
  const tops = rows.map((row) => row.getBoundingClientRect().top);
  return rows.map((row, at) => ({
    id: row.dataset.rowId ?? "",
    top: tops[at] ?? 0,
    bottom: tops[at + 1] ?? end,
    closed: row.getAttribute("aria-expanded") === "false",
  }));
};

/** What scrolls up and down around the table: the sheet, something around it, or the page. */
const scrollerOf = (from: Element) => {
  for (let at = from.parentElement; at; at = at.parentElement) {
    const { overflowY } = getComputedStyle(at);
    if (/auto|scroll/.test(overflowY) && at.scrollHeight > at.clientHeight) return at;
  }
  return document.scrollingElement;
};
const scrollNear = (scroller: Element | null, y: number) => {
  if (!scroller) return;
  const page = scroller === document.scrollingElement;
  const box = scroller.getBoundingClientRect();
  const top = page ? 0 : Math.max(0, box.top);
  const bottom = page ? innerHeight : Math.min(innerHeight, box.bottom);
  const past = Math.min(0, y - top - EDGE) + Math.max(0, y - bottom + EDGE);
  // Faster the closer to the edge, or past it.
  if (past) scroller.scrollBy(0, Math.max(-14, Math.min(14, past / 4)));
};

interface Held {
  id: string;
  from: { x: number; y: number };
  at: { x: number; y: number };
  grab: Grab;
  what: string;
  frame: number;
  landing: Landing | null;
  begun: boolean;
  stop: () => void;
}

type Table = RefObject<HTMLTableElement | null>;
type Words = typeof ROW_LABELS;

const useDrag = (
  table: Table,
  begin: (id: string) => { grab: Grab; what: string } | null,
  options: RowToolsOptions,
  move: (move: RowMove) => void,
  onCancel: (what: string) => void,
) => {
  const held = useRef<Held | null>(null);
  const chip = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  // While a row is held the app may draw again, and what it says then counts.
  const latest = useRef({ options, move, onCancel });
  useLayoutEffect(() => {
    latest.current = { options, move, onCancel };
  });
  useLayoutEffect(() => () => held.current?.stop(), []);

  const look = (now: Held) => {
    const sheet = table.current;
    const box = sheet?.parentElement?.getBoundingClientRect();
    if (!sheet || !box) return;
    const rtl = getComputedStyle(sheet).direction === "rtl";
    const indent = indentOf(sheet);
    const { canMove } = latest.current.options;
    const bands = bandsOf(sheet);
    const across = ((now.at.x - now.from.x) * (rtl ? -1 : 1)) / indent;
    now.landing =
      dropsAt(now.grab, bands, now.at.y, Math.round(across))
        .filter((one) => canMove?.(one) ?? true)
        .map((one) => landingOf(now.grab, bands, one))
        .at(0) ?? null;
    chip.current?.style.setProperty(
      "transform",
      `translate(${now.at.x - box.left}px, ${now.at.y - box.top}px)`,
    );
    const main = sheet.querySelector("td[data-sheet-main]")?.getBoundingClientRect();
    const side = main ? (rtl ? box.right - main.right : main.left - box.left) : 0;
    const head = sheet.tHead?.getBoundingClientRect().bottom ?? box.top;
    const { landing } = now;
    const next: Drag["landing"] = landing && {
      top: Math.min(box.bottom, Math.max(head, landing.y)) - box.top,
      start: side + 14 + landing.level * indent,
      into: landing.into,
    };
    setDrag((was) =>
      was && JSON.stringify(was.landing) === JSON.stringify(next)
        ? was
        : { moving: now.grab.moving, what: now.what, landing: next },
    );
  };

  /** Follows one pointer from the grip until it is let go. A short press is a click. */
  const hold = (event: PointerEvent<HTMLElement>, id: string) => {
    const start = event.button === 0 && !held.current ? begin(id) : null;
    if (!start) return;
    // Nothing gets marked as text, and the click still comes.
    event.preventDefault();
    const grip = event.currentTarget;
    const { pointerId } = event;
    grip.setPointerCapture(pointerId);
    const from = { x: event.clientX, y: event.clientY };
    const away = new AbortController();
    const { signal } = away;
    const now: Held = {
      ...{ id, from, at: from, ...start, frame: 0, landing: null, begun: false },
      stop: () => {
        away.abort();
        cancelAnimationFrame(now.frame);
        held.current = null;
      },
    };
    held.current = now;
    const turn = () => {
      scrollNear(table.current && scrollerOf(table.current), now.at.y);
      look(now);
      now.frame = requestAnimationFrame(turn);
    };
    const end = (goes: boolean) => {
      now.stop();
      if (!now.begun) return;
      setDrag(null);
      // It isn't a click on the grip any more.
      const noClick = (click: Event) => click.stopPropagation();
      addEventListener("click", noClick, { capture: true, once: true });
      setTimeout(() => removeEventListener("click", noClick, { capture: true }), 0);
      if (goes && now.landing) latest.current.move(now.landing.move);
      else if (!goes) latest.current.onCancel(now.what);
    };
    const on = <K extends keyof HTMLElementEventMap>(
      name: K,
      run: (event: HTMLElementEventMap[K]) => void,
    ) => grip.addEventListener(name, run, { signal });
    on("pointermove", ({ clientX: x, clientY: y }) => {
      now.at = { x, y };
      if (now.begun || Math.hypot(x - from.x, y - from.y) < FAR) return;
      now.begun = true;
      turn();
    });
    on("pointerup", () => {
      if (now.begun) look(now);
      end(true);
    });
    on("pointercancel", () => end(false));
    // The row went away under the pointer.
    addEventListener("lostpointercapture", () => end(false), { signal });
    // Before whatever else Escape would close.
    addEventListener(
      "keydown",
      (key) => {
        if (key.key !== "Escape" || !now.begun) return;
        key.preventDefault();
        key.stopImmediatePropagation();
        end(false);
      },
      { signal, capture: true },
    );
  };
  return { drag, chip, hold };
};

/** What can be done with whole rows: move, select and delete, by hand and with the keyboard. */
export const useRowTools = (
  table: Table,
  options: RowToolsOptions,
  words: Words,
  say: (text: string) => void,
) => {
  const { rows = EMPTY, onMove, canMove, selected = NONE, onSelectedChange } = options;
  const { onRemove, canRemove } = options;
  /** The row the keyboard goes back to once the rows are where they belong. */
  const next = useRef<string | null>(null);
  /** Where a selection of several in a row began. */
  const anchor = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (next.current === null) return;
    let id: string | undefined = next.current;
    // It may have gone into something closed.
    while (id && !rowById(table.current, id)) id = parentOf(rows, id)?.id;
    if (id) rowById(table.current, id)?.focus();
    next.current = null;
  });

  /** A selected row stands for all of them. */
  const meant = (id: string) => (selected.has(id) ? [...selected] : [id]);
  const called = (ids: readonly string[]) => {
    const tops = topsOf(rows, withInside(rows, ids));
    const [only] = tops;
    return tops.length === 1 && only?.name ? only.name : words.rows(tops.length);
  };
  const move = (one: RowMove, id = one.rows[0] ?? "") => {
    const before = [...rows];
    const after = moveRows(before, one);
    if (after === before || !onMove) return;
    onMove(one);
    next.current = id;
    const into = parentOf(after, id);
    const left = parentOf(before, id);
    const beside = after.filter((row) => parentOf(after, row.id)?.id === into?.id);
    say(
      words.moved(called(one.rows), {
        at: beside.findIndex((row) => row.id === id) + 1,
        of: beside.length,
        ...(into?.name ? { into: into.name } : {}),
        ...(left?.name && left.id !== into?.id ? { left: left.name } : {}),
      }),
    );
  };
  /** What a step would do, or null when it can't be. */
  const stepOf = (id: string, step: RowStep) => {
    const one = onMove ? stepMove(rows, meant(id), step) : null;
    return one && (canMove?.(one) ?? true) ? one : null;
  };
  const go = (id: string, step: RowStep) => {
    const one = stepOf(id, step);
    if (one) move(one, id);
    else say(words.stuck(called(meant(id))));
  };
  const change = (to: ReadonlySet<string>) => {
    onSelectedChange?.(to);
    say(words.selected(topsOf(rows, to).length));
  };
  const range = (id: string) => {
    const [from, to] = [anchor.current ?? id, id]
      .map((one) => rows.findIndex((row) => row.id === one))
      .sort((a, b) => a - b);
    return rows.slice(Math.max(0, from ?? 0), (to ?? 0) + 1).map((row) => row.id);
  };
  const select = (id: string, on: boolean, many = false) => {
    change(selectRows(rows, selected, many ? range(id) : [id], on));
    if (!many) anchor.current = id;
  };
  const selectAll = (on: boolean) => change(new Set(on ? rows.map((row) => row.id) : []));
  /** Shift and an arrow: all rows between where it began and where it is now. */
  const extend = (row: HTMLElement, by: number) => {
    const list = rowsOf(row.closest("table") ?? row);
    const to = list[list.indexOf(row) + by];
    const id = to?.dataset.rowId;
    if (!to || !id) return;
    if (!selected.has(row.dataset.rowId ?? "")) anchor.current = row.dataset.rowId ?? null;
    change(selectRows(rows, NONE, range(id), true));
    to.focus();
  };
  const remove = (id: string) => {
    const ids = meant(id);
    if (!(canRemove?.(ids) ?? true)) return say(words.kept(called(ids)));
    const gone = withInside(rows, ids);
    const seen = table.current ? rowsOf(table.current).map((row) => row.dataset.rowId ?? "") : [];
    const from = seen.indexOf(id);
    const stays = (one: string) => !gone.has(one);
    next.current = seen.slice(from).find(stays) ?? seen.slice(0, from).findLast(stays) ?? null;
    say(words.removed(called(ids)));
    onRemove?.(ids);
  };

  const { drag, chip, hold } = useDrag(
    table,
    (id) => {
      const row = rows.find((one) => one.id === id);
      if (!row || !onMove) return null;
      const ids = meant(id);
      const grab = { rows, ids, moving: withInside(rows, ids), level: row.level };
      return { grab, what: called(ids) };
    },
    options,
    (one) => move(one, one.rows[0]),
    (what) => say(words.cancelled(what)),
  );

  const moveKey = (key: string, id: string, rtl: boolean) => {
    const steps: Record<string, RowStep> = {
      ...{ ArrowUp: "up", ArrowDown: "down" },
      ...{ ArrowRight: rtl ? "out" : "in", ArrowLeft: rtl ? "in" : "out" },
    };
    const step = steps[key];
    if (!step || !onMove) return false;
    go(id, step);
    return true;
  };
  const selectKey = (event: KeyboardEvent, row: HTMLElement, id: string) => {
    if (!onSelectedChange) return false;
    const by = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (event.key === " ") select(id, !selected.has(id));
    else if (event.key === "Escape" && selected.size) selectAll(false);
    else if (event.shiftKey && by) extend(row, by);
    else return false;
    return true;
  };
  const rowKey = (event: KeyboardEvent, row: HTMLElement, id: string) => {
    const mod = event.metaKey || event.ctrlKey;
    if (mod) {
      if (!onSelectedChange || event.altKey || event.key.toLowerCase() !== "a") return false;
      selectAll(true);
      return true;
    }
    if (event.altKey) return moveKey(event.key, id, getComputedStyle(row).direction === "rtl");
    if (!onRemove || !["Delete", "Backspace"].includes(event.key)) return selectKey(event, row, id);
    remove(id);
    return true;
  };
  /** The keys on a row itself, before those that go from row to row. */
  const onKey = (event: KeyboardEvent<HTMLElement>) => {
    const row = event.target;
    if (!(row instanceof HTMLElement) || !row.matches(ROW)) return;
    const id = row.dataset.rowId;
    if (!id || !rows.some((one) => one.id === id)) return;
    if (rowKey(event, row, id)) event.preventDefault();
  };
  return {
    ...{ drag, chip, hold, onKey, words },
    moves: Boolean(onMove),
    selects: Boolean(onSelectedChange),
    removes: Boolean(onRemove),
    selected,
    /** Something in it is, but not all of it. */
    partly: (id: string) =>
      !selected.has(id) && [...withInside(rows, [id])].some((one) => selected.has(one)),
    all: rows.length > 0 && rows.every((row) => selected.has(row.id)),
    nameOf: (id: string | undefined) => rows.find((row) => row.id === id)?.name,
    parentName: (id: string) => parentOf(rows, id)?.name,
    ...{ stepOf, go, select, selectAll },
  };
};
export type RowTools = ReturnType<typeof useRowTools>;
