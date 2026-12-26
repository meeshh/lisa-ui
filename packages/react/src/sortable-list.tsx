"use client";
import { ArrowDownToLine, ArrowUpToLine, GripVertical, MoveDown, MoveUp } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "./cn.tsx";
import { useSortDrag } from "./internal/sort-drag.ts";
import { Kbd } from "./kbd.tsx";
import { Menu, MenuItem } from "./menu.tsx";

const LABELS = {
  move: (name: string) => `Move ${name}`,
  up: "Up",
  down: "Down",
  top: "To the top",
  bottom: "To the bottom",
  /** Read aloud once it is there. */
  moved: (name: string, place: number, count: number) => `${name}: now ${place} of ${count}`,
  /** Read aloud where it can't go further. */
  stuck: (name: string) => `${name} can't go further`,
};
export type SortableListLabels = typeof LABELS;

interface GripProps {
  name: string;
  at: number;
  count: number;
  words: SortableListLabels;
  disabled: boolean;
  onHold: (event: PointerEvent<HTMLElement>) => void;
  onMove: (to: number) => void;
}
/** Dragged it moves the row, and pressed it offers the same in a menu, for who can't drag. */
const Grip = ({ name, at, count, words, disabled, onHold, onMove }: GripProps) => {
  const [open, setOpen] = useState(false);
  const last = count - 1;
  const steps = [
    { word: words.up, icon: <MoveUp aria-hidden />, to: at - 1, keys: "alt+arrowup" },
    { word: words.down, icon: <MoveDown aria-hidden />, to: at + 1, keys: "alt+arrowdown" },
    { word: words.top, icon: <ArrowUpToLine aria-hidden />, to: 0 },
    { word: words.bottom, icon: <ArrowDownToLine aria-hidden />, to: last },
  ];
  const onKey = (event: KeyboardEvent) => {
    if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
    // Without Alt the arrows open the menu.
    event.preventDefault();
    event.stopPropagation();
    onMove(at + (event.key === "ArrowUp" ? -1 : 1));
  };
  return (
    <Menu
      align="start"
      open={open}
      onOpenChange={setOpen}
      trigger={
        <button
          type="button"
          data-sort-grip=""
          disabled={disabled}
          aria-label={words.move(name)}
          aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
          onPointerDown={onHold}
          // Pressing it must not open the menu yet: that may be the start of dragging.
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => {
            if (event.detail > 0) setOpen(!open);
          }}
          onKeyDownCapture={onKey}
          className="grid h-7 w-6 shrink-0 cursor-grab! touch-none place-items-center rounded-md text-soft hover:text-ink active:cursor-grabbing! disabled:cursor-default! disabled:opacity-45 pointer-coarse:size-10"
        >
          <GripVertical aria-hidden className="size-4" />
        </button>
      }
    >
      {steps.map(({ word, icon, to, keys }) => (
        <MenuItem key={word} disabled={to < 0 || to > last || to === at} onClick={() => onMove(to)}>
          {icon}
          <span className="flex-1">{word}</span>
          {keys ? <Kbd keys={keys} /> : null}
        </MenuItem>
      ))}
    </Menu>
  );
};

export interface SortableListProps<T> {
  /** What is put in order. */
  "aria-label": string;
  items: readonly T[];
  itemKey: (item: T) => string;
  /** What each is called, for its grip and for what is read aloud. */
  itemName: (item: T) => string;
  /** All of them in their new order. The app keeps it. */
  onItemsChange: (items: T[]) => void;
  /** What stands in a row, beside its grip. */
  children: (item: T, at: number) => ReactNode;
  disabled?: boolean;
  labels?: Partial<SortableListLabels>;
  className?: string;
}
/**
 * Rows to put in another order: by dragging the grip, with Alt and an arrow on it, or from its menu.
 * It runs to the edges of what it is in, such as a `Panel` that is `flush`.
 */
export function SortableList<T>({
  "aria-label": label,
  items,
  itemKey,
  itemName,
  onItemsChange,
  children,
  disabled = false,
  labels,
  className,
}: SortableListProps<T>) {
  const words = { ...LABELS, ...labels };
  const list = useRef<HTMLUListElement>(null);
  const [said, setSaid] = useState("");
  /** The row the keyboard stays on once it is in its new place. */
  const next = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (next.current === null) return;
    const at = items.findIndex((item) => itemKey(item) === next.current);
    next.current = null;
    list.current?.children[at]?.querySelector<HTMLElement>("[data-sort-grip]")?.focus();
  });
  const move = (from: number, to: number) => {
    const item = items[from];
    if (item === undefined) return;
    if (to < 0 || to >= items.length) {
      setSaid(words.stuck(itemName(item)));
      return;
    }
    const after = [...items];
    after.splice(from, 1);
    after.splice(to, 0, item);
    next.current = itemKey(item);
    onItemsChange(after);
    setSaid(words.moved(itemName(item), to + 1, items.length));
  };
  const { drop, hold } = useSortDrag(list, move);
  return (
    <div className={cn("relative", className)}>
      <ul ref={list} aria-label={label}>
        {items.map((item, at) => (
          <li
            key={itemKey(item)}
            className={cn(
              "flex items-center gap-2 border-b border-line py-2 ps-3 pe-5 last:border-0",
              drop?.from === at && "opacity-45",
            )}
          >
            <Grip
              name={itemName(item)}
              at={at}
              count={items.length}
              words={words}
              disabled={disabled}
              onHold={(event) => hold(event, at)}
              onMove={(to) => move(at, to)}
            />
            <div className="min-w-0 flex-1">{children(item, at)}</div>
          </li>
        ))}
      </ul>
      {drop && drop.to !== null ? (
        <div
          aria-hidden
          data-sort-drop=""
          className="pointer-events-none absolute inset-x-3 z-10 -mt-px h-0.5 rounded-full bg-primary"
          style={{ top: drop.top }}
        />
      ) : null}
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
