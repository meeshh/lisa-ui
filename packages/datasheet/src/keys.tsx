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
import { ROW } from "./internal/typing.ts";

const LABELS = {
  group: "Table",
  keys: "Keys for this table",
  enter: "Go into the table",
  move: "Rows",
  open: "Open or close",
  edit: "Edit",
  select: "Select",
  selectMore: "Select more",
  selectAll: "Select all",
  moveRow: "Move row",
  moveInOut: "Move in or out",
  details: "Details",
  remove: "Delete",
  leaveRow: "Leave",
  nextCell: "Next row",
  previousCell: "Previous row",
  leaveCell: "Back to the row",
};
export type SheetKeysLabels = typeof LABELS;

type Place = "away" | "row" | "cell" | "other";
/** Reads the sheet where it is drawn, so that it follows whatever the app lets people do in it. */
const readSheet = (area: RefObject<HTMLElement | null>, main: boolean) => {
  const table = () => area.current?.querySelector<HTMLElement>("[role=treegrid]") ?? null;
  const has = (selector: string) => Boolean(table()?.querySelector(selector));
  const is = (selector: string) => table()?.matches(selector) ?? false;
  const focused = () => document.activeElement;
  return {
    place: (): Place => {
      const at = focused();
      if (!at || at === document.body) return main && has(ROW) ? "away" : "other";
      if (!table()?.contains(at)) return "other";
      if (at.matches(ROW)) return "row";
      return at.matches("[data-sheet-cell]") ? "cell" : "other";
    },
    /** Back to where somebody was, or to the first row. */
    enter: () => table()?.querySelector<HTMLElement>(`${ROW}[tabindex="0"]`)?.focus(),
    leave: () => {
      const at = focused();
      if (at instanceof HTMLElement) at.blur();
    },
    can: () => ({
      open: has(`${ROW}[aria-expanded]`),
      edit: has("[data-sheet-cell]"),
      select: is("[aria-multiselectable]"),
      move: is("[data-sheet-moves]"),
      remove: is("[data-sheet-removes]"),
      details: has("[data-sheet-detailed]"),
    }),
  };
};
type Sheet = ReturnType<typeof readSheet>;
type Can = keyof ReturnType<Sheet["can"]>;

interface Key {
  keys: string[];
  name: keyof SheetKeysLabels;
  /** Only where the app lets people do it. */
  needs?: Can;
  /** Only in the list of all keys. */
  rare?: boolean;
}
const ROW_KEYS: Key[] = [
  { keys: ["arrowup", "arrowdown"], name: "move" },
  { keys: ["arrowleft", "arrowright"], name: "open", needs: "open" },
  { keys: ["enter"], name: "edit", needs: "edit" },
  { keys: ["space"], name: "select", needs: "select" },
  { keys: ["shift+arrowup", "shift+arrowdown"], name: "selectMore", needs: "select", rare: true },
  { keys: ["mod+a"], name: "selectAll", needs: "select", rare: true },
  { keys: ["alt+arrowup", "alt+arrowdown"], name: "moveRow", needs: "move" },
  { keys: ["alt+arrowleft", "alt+arrowright"], name: "moveInOut", needs: "move" },
  { keys: ["alt+enter"], name: "details", needs: "details" },
  { keys: ["backspace"], name: "remove", needs: "remove" },
];
const LEAVE_ROW: Key = { keys: ["escape"], name: "leaveRow" };
const CELL_KEYS: Key[] = [
  { keys: ["enter"], name: "nextCell" },
  { keys: ["shift+enter"], name: "previousCell" },
  { keys: ["escape"], name: "leaveCell" },
];
const AWAY: Key[] = [{ keys: ["arrowup", "arrowdown"], name: "enter" }];

const Sheets = createContext<{ sheet: Sheet; words: SheetKeysLabels } | null>(null);

export interface SheetKeysProps {
  /** The page is this table: the arrows go into it from nowhere in particular. One on a page. */
  main?: boolean;
  labels?: Partial<SheetKeysLabels>;
  /** The `DataSheet`, and `SheetKeyHints` where they should stand. */
  children: ReactNode;
}
/**
 * The way into the table and out of it with the keyboard, and its keys in the list of all keys.
 * Needs `Shortcuts` around the app.
 */
export const SheetKeys = ({ main = false, labels, children }: SheetKeysProps) => {
  const area = useRef<HTMLDivElement>(null);
  const sheet = useMemo(() => readSheet(area, main), [main]);
  const words = { ...LABELS, ...labels };
  const { group } = words;
  const away = () => sheet.place() === "away";
  const enter = { name: words.enter, group, run: sheet.enter, when: away };
  // The table has these keys itself.
  const listed = ROW_KEYS.flatMap(({ keys, name, needs }): Shortcut[] =>
    keys.slice(0, 1).map((first) => ({
      ...{ keys: first, name: words[name], group, run: () => {}, listedOnly: true },
      when: () => !needs || sheet.can()[needs],
    })),
  );
  useShortcuts([
    { ...enter, keys: "arrowdown" },
    { ...enter, keys: "arrowup", unlisted: true },
    ...listed,
    {
      ...{ keys: "escape", name: words.leaveRow, group, run: sheet.leave },
      when: () => sheet.place() === "row",
    },
  ]);
  return (
    <Sheets value={{ sheet, words }}>
      <div ref={area} className="contents">
        {children}
      </div>
    </Sheets>
  );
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
  // The table is only there after the first drawing.
  later();
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("focusin", later);
    document.removeEventListener("focusout", later);
  };
};
const hintsOf = (sheet: Sheet): Key[] => {
  const place = sheet.place();
  if (place === "away") return AWAY;
  if (place === "cell") return CELL_KEYS;
  if (place !== "row") return [];
  const can = sheet.can();
  const now = ROW_KEYS.filter(({ needs, rare }) => !rare && (!needs || can[needs]));
  return [...now, LEAVE_ROW];
};
/** The keys that work where the keyboard is now: on a row, in a cell or outside. In `SheetKeys`. */
export const SheetKeyHints = ({ className }: { className?: string }) => {
  const context = use(Sheets);
  if (!context) throw new Error("SheetKeyHints need a <SheetKeys> around them.");
  const { sheet, words } = context;
  // As text, so that it is only drawn again when something changed.
  const now = useCallback(() => JSON.stringify(hintsOf(sheet)), [sheet]);
  const hints = JSON.parse(useSyncExternalStore(onFocusMoved, now, () => "[]")) as Key[];
  return (
    <ul
      aria-label={words.keys}
      className={cn(
        "hidden min-h-5 flex-wrap items-center gap-x-4 gap-y-1 text-soft pointer-fine:@2xl:flex",
        className,
      )}
    >
      {hints.map(({ keys, name }) => (
        <li key={name} className="flex items-center gap-1.5">
          <Kbd keys={keys} />
          {words[name]}
        </li>
      ))}
    </ul>
  );
};
