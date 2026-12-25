"use client";
import { cn } from "@lisa-ui/react/cn";
import { Kbd } from "@lisa-ui/react/kbd";
import { type Shortcut, useShortcuts } from "@lisa-ui/react/shortcuts";
import {
  createContext,
  type ReactNode,
  type RefObject,
  use,
  useCallback,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";

const LABELS = {
  group: "Lists",
  keys: "Keys for this list",
  move: "Move",
  next: "Next row",
  previous: "Previous row",
  open: "Open",
  page: "Page",
  nextPage: "Next page",
  previousPage: "Previous page",
  select: "Select",
  search: "Search",
  leaveSearch: "Leave search",
  leaveRow: "Leave row",
};
export type TableKeysLabels = typeof LABELS;

const isShown = (element: HTMLElement) => element.offsetParent !== null;
const focused = () =>
  document.activeElement instanceof HTMLElement ? document.activeElement : null;

/** Reads the list where it is drawn, so that it follows whatever the app shows in it. */
const readList = (area: RefObject<HTMLElement | null>, main: boolean) => {
  const all = (selector: string) =>
    [...(area.current?.querySelectorAll<HTMLElement>(selector) ?? [])].filter(isShown);
  /** What of a row takes the keyboard: its link, or the first thing to press in it. */
  const handle = (row: HTMLElement) =>
    row.querySelector<HTMLElement>("a[data-row]") ??
    row.querySelector<HTMLElement>("a[href],button:not(:disabled)");
  const rows = () => all("tbody tr").filter((row) => handle(row));
  const row = () => rows().find((one) => one.contains(focused()));
  const search = () => all("input[type=search]")[0];
  const box = () => row()?.querySelector<HTMLElement>("[data-select]") ?? null;
  const pager = (to: "previous" | "next") => all(`[data-page=${to}]:not(:disabled)`)[0];
  /** From nowhere in particular the arrows go into the list of a page that is one. */
  const reachable = () => {
    if (row()) return true;
    const at = focused();
    return main && (!at || at === document.body) && rows().length > 0;
  };
  const move = (by: 1 | -1) => {
    const list = rows();
    const at = list.findIndex((one) => one.contains(focused()));
    const next = at < 0 ? list.at(by > 0 ? 0 : -1) : list[at + by];
    if (!next) return;
    handle(next)?.focus({ preventScroll: true });
    next.scrollIntoView({ block: "nearest" });
  };
  return {
    ...{ row, search, box, pager, reachable, move },
    onLink: () => {
      const at = row();
      return Boolean(at) && focused() === (at && handle(at));
    },
    searching: () => search() !== undefined && focused() === search(),
    selects: () => all("[data-select]").length > 0,
  };
};
type List = ReturnType<typeof readList>;

const shortcutsOf = (list: List, words: TableKeysLabels): Shortcut[] => {
  const one = (keys: string, name: string, run: () => void, when: () => boolean): Shortcut => ({
    ...{ keys, name, group: words.group, run, when },
  });
  const pages = (to: "previous" | "next") => () => list.reachable() && Boolean(list.pager(to));
  return [
    one("arrowdown", words.next, () => list.move(1), list.reachable),
    one("arrowup", words.previous, () => list.move(-1), list.reachable),
    { ...one("j", words.next, () => list.move(1), list.reachable), unlisted: true },
    { ...one("k", words.previous, () => list.move(-1), list.reachable), unlisted: true },
    one("arrowright", words.nextPage, () => list.pager("next")?.click(), pages("next")),
    one("arrowleft", words.previousPage, () => list.pager("previous")?.click(), pages("previous")),
    one(
      "x",
      words.select,
      () => list.box()?.click(),
      () => list.box() !== null,
    ),
    one(
      "/",
      words.search,
      () => list.search()?.focus(),
      () => list.search() !== undefined,
    ),
    {
      ...one(
        "escape",
        words.leaveRow,
        () => focused()?.blur(),
        () => list.searching() || Boolean(list.row()),
      ),
      typing: true,
    },
  ];
};

const Lists = createContext<{ list: List; words: TableKeysLabels } | null>(null);

export interface TableKeysProps {
  /** The page is this list: the arrows go into it from nowhere in particular. One on a page. */
  main?: boolean;
  labels?: Partial<TableKeysLabels>;
  /** The search, the `DataTable` and its `TableFooter`. */
  children: ReactNode;
}
/** Arrows, `x`, `/` and Escape for the list in it. Needs `Shortcuts` around the app. */
export const TableKeys = ({ main = false, labels, children }: TableKeysProps) => {
  const area = useRef<HTMLDivElement>(null);
  const list = useMemo(() => readList(area, main), [main]);
  const words = { ...LABELS, ...labels };
  useShortcuts(shortcutsOf(list, words));
  return (
    <Lists value={{ list, words }}>
      <div ref={area} className="contents">
        {children}
      </div>
    </Lists>
  );
};

interface Hint {
  keys: string[];
  name: string;
  /** Whether it would do something right now. */
  on: boolean;
}
const hintsOf = (list: List, words: TableKeysLabels): Hint[] => {
  const searching = list.searching();
  const inRow = Boolean(list.row());
  const paged = Boolean(list.pager("previous") || list.pager("next"));
  return [
    { keys: ["arrowup", "arrowdown"], name: words.move, on: list.reachable() },
    { keys: ["enter"], name: words.open, on: list.onLink() },
    { keys: ["arrowleft", "arrowright"], name: words.page, on: list.reachable() && paged },
    ...(list.selects() ? [{ keys: ["x"], name: words.select, on: list.box() !== null }] : []),
    ...(list.search() ? [{ keys: ["/"], name: words.search, on: !searching }] : []),
    {
      keys: ["escape"],
      name: searching ? words.leaveSearch : words.leaveRow,
      on: searching || inRow,
    },
  ];
};
/** Calls back once the keyboard has settled somewhere else. */
const onFocusMoved = (listener: () => void) => {
  let frame = 0;
  const later = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(listener);
  };
  document.addEventListener("focusin", later);
  document.addEventListener("focusout", later);
  // The list is only there after the first drawing.
  later();
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("focusin", later);
    document.removeEventListener("focusout", later);
  };
};
/** The keys of the list, faint while they would do nothing. For a `TableFooter` in `TableKeys`. */
export const KeyHints = () => {
  const context = use(Lists);
  if (!context) throw new Error("KeyHints need a <TableKeys> around them.");
  const { list, words } = context;
  // As text, so that it is only drawn again when something changed.
  const now = useCallback(() => JSON.stringify(hintsOf(list, words)), [list, words]);
  const hints = JSON.parse(useSyncExternalStore(onFocusMoved, now, () => "[]")) as Hint[];
  return (
    <ul
      aria-label={words.keys}
      className="hidden flex-wrap items-center gap-x-4 gap-y-1 text-soft pointer-fine:@2xl:flex"
    >
      {hints.map(({ keys, name, on }) => (
        <li
          key={keys.join()}
          aria-disabled={!on}
          className={cn("flex items-center gap-1.5 transition-opacity", !on && "opacity-45")}
        >
          <Kbd keys={keys} />
          {name}
        </li>
      ))}
    </ul>
  );
};
