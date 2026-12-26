"use client";
import { Dialog } from "@base-ui/react/dialog";
import { Search } from "lucide-react";
import {
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "./cn.tsx";
import type { DialogChange } from "./dialog.tsx";

export interface CommandPaletteProps<T> {
  open: boolean;
  onOpenChange: (open: boolean, change?: DialogChange) => void;
  /** What it is, for a screen reader; the name of its field as well. */
  title: string;
  placeholder?: string;
  query: string;
  onQueryChange: (query: string) => void;
  /** What was found for the text, the best first. The app searches; nothing is left out here. */
  items: readonly T[];
  itemKey: (item: T) => string;
  /** The heading it stands under. Those of one group follow each other. */
  itemGroup?: (item: T) => string;
  children: (item: T) => ReactNode;
  onPick: (item: T) => void;
  /** Tab on what is chosen, such as writing it out in the field. True if there was something to do. */
  onComplete?: (item: T) => boolean;
  /** Tab where nothing is left to complete, and Shift Tab: usually the next of `filters`. */
  onTab?: (back: boolean) => void;
  /** Backspace in the empty field: usually out of `scope`. */
  onLeave?: () => void;
  onPaste?: (event: ClipboardEvent<HTMLInputElement>) => void;
  /** What was found belongs to an earlier text. Enter waits, and takes the best once it is there. */
  loading?: boolean;
  loadingText?: ReactNode;
  emptyText?: ReactNode;
  /** Before the field: what it is about. */
  scope?: ReactNode;
  /** Between the field and what was found, such as `PaletteFilters`. */
  filters?: ReactNode;
  /** Takes the place of what was found, such as a pasted list. */
  instead?: ReactNode;
  footer?: ReactNode;
  className?: string;
  backdropClassName?: string;
}

const STEPS: Record<string, 1 | -1> = { ArrowDown: 1, ArrowUp: -1 };
/** Those that follow each other under one heading, with their place in the whole list. */
const inGroups = <T,>(items: readonly T[], groupOf: (item: T) => string) => {
  const groups: { name: string; from: number; items: T[] }[] = [];
  items.forEach((item, at) => {
    const name = groupOf(item);
    const last = groups.at(-1);
    if (last?.name === name) last.items.push(item);
    else groups.push({ name, from: at, items: [item] });
  });
  return groups;
};

interface FoundProps<T>
  extends Pick<CommandPaletteProps<T>, "items" | "itemKey" | "itemGroup" | "children" | "onPick"> {
  id: string;
  label: string;
  chosen: number;
  onChoose: (at: number) => void;
}
function Found<T>({
  id,
  label,
  items,
  itemKey,
  itemGroup = () => "",
  children,
  onPick,
  chosen,
  onChoose,
}: FoundProps<T>) {
  const option = (item: T, at: number) => (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the field above has the keyboard
    <div
      key={itemKey(item)}
      id={`${id}-${at}`}
      role="option"
      tabIndex={-1}
      aria-selected={at === chosen}
      ref={(element) => {
        if (at === chosen) element?.scrollIntoView({ block: "nearest" });
      }}
      onMouseMove={() => at !== chosen && onChoose(at)}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => onPick(item)}
      className={cn(
        "flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 py-1.5",
        at === chosen && "bg-primary/12",
      )}
    >
      {children(item)}
    </div>
  );
  return (
    <div id={id} role="listbox" aria-label={label}>
      {inGroups(items, itemGroup).map(({ name, from, items: group }) => (
        // biome-ignore lint/a11y/useSemanticElements: a fieldset can't be in a listbox
        <div key={`${name} ${from}`} role="group" aria-label={name || label}>
          {name ? (
            <p aria-hidden className="px-2 pt-2 pb-1 text-soft">
              {name}
            </p>
          ) : null}
          {group.map((item, at) => option(item, from + at))}
        </div>
      ))}
    </div>
  );
}

function Content<T>({
  title,
  placeholder,
  query,
  onQueryChange,
  items,
  onPick,
  onComplete,
  onTab,
  onLeave,
  onPaste,
  loading = false,
  loadingText = "Searching…",
  emptyText = "Nothing found",
  scope,
  filters,
  instead,
  footer,
  field,
  ...found
}: Omit<CommandPaletteProps<T>, "open" | "onOpenChange" | "className" | "backdropClassName"> & {
  field: (input: HTMLInputElement) => () => void;
}) {
  const id = useId();
  const [{ at, about }, setAt] = useState({ at: 0, about: query });
  // Another text starts at the best again.
  const chosen = about === query ? Math.max(0, Math.min(at, items.length - 1)) : 0;
  const item = items[chosen];
  const choose = (next: number) => setAt({ at: next, about: query });

  /** Enter came before what was found did: the best one is taken once that is there. */
  const early = useRef<string | null>(null);
  const pick = useRef(onPick);
  const best = items[0];
  useEffect(() => {
    pick.current = onPick;
  });
  useEffect(() => {
    if (loading || early.current === null) return;
    const same = early.current === query;
    early.current = null;
    if (same && best !== undefined) pick.current(best);
  }, [loading, query, best]);

  const enter = () => {
    if (loading) early.current = query;
    else if (item !== undefined) onPick(item);
  };
  const tab = (back: boolean) => {
    if (!back && item !== undefined && onComplete?.(item)) return true;
    onTab?.(back);
    return Boolean(onTab);
  };
  /** Whether the key was for the palette. */
  const use = ({ key, shiftKey, nativeEvent }: KeyboardEvent) => {
    if (nativeEvent.isComposing) return false;
    const step = STEPS[key];
    if (step) choose((chosen + step + items.length) % Math.max(items.length, 1));
    else if (key === "Enter") enter();
    else if (key === "Tab") return tab(shiftKey);
    else if (key === "Backspace" && !query && onLeave) onLeave();
    else return false;
    return true;
  };
  return (
    <>
      <Dialog.Title className="sr-only">{title}</Dialog.Title>
      <div className="flex items-center gap-2.5 border-b border-line px-4">
        <Search aria-hidden className="size-4.5 shrink-0 text-soft" />
        {scope}
        <input
          ref={field}
          role="combobox"
          aria-label={title}
          aria-expanded={!instead}
          aria-controls={instead ? undefined : id}
          aria-autocomplete="list"
          aria-activedescendant={!instead && item !== undefined ? `${id}-${chosen}` : undefined}
          autoComplete="off"
          placeholder={placeholder}
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onPaste={onPaste}
          onKeyDown={(event) => {
            if (use(event)) event.preventDefault();
          }}
          className="h-13 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-soft"
        />
      </div>
      {filters}
      {instead ?? (
        <div className="h-[26rem] min-h-0 overflow-y-auto p-2">
          <Found
            id={id}
            label={title}
            items={items}
            chosen={chosen}
            onChoose={choose}
            onPick={onPick}
            {...found}
          />
          <p role="status" className={items.length ? "sr-only" : "px-2 py-3 text-soft"}>
            {items.length ? "" : loading ? loadingText : emptyText}
          </p>
        </div>
      )}
      {footer ? (
        <div className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-1 border-t border-line bg-canvas px-4 py-2 text-soft">
          {footer}
        </div>
      ) : null}
    </>
  );
}

/**
 * The dialog waits a frame before it moves the focus, and whoever types right after ⌘K would lose
 * the first letters. So the field takes it as soon as it is there, and remembers where it was. A menu
 * that opened the palette gives the focus back to its button only after that: nothing behind an open
 * palette keeps it.
 */
const useFieldAtOnce = (open: boolean) => {
  const field = useRef<HTMLInputElement>(null);
  const before = useRef<Element | null>(null);
  const isOpen = useRef(open);
  useLayoutEffect(() => {
    isOpen.current = open;
  });
  const enter = useCallback((input: HTMLInputElement) => {
    field.current = input;
    const at = document.activeElement;
    if (at !== input) before.current = at;
    input.focus({ preventScroll: true });
    const palette = input.closest("[role=dialog]");
    const keep = ({ target }: FocusEvent) => {
      if (!isOpen.current || !(target instanceof Element) || palette?.contains(target)) return;
      if (!target.closest("[aria-hidden=true]")) return;
      before.current = target;
      input.focus({ preventScroll: true });
    };
    document.addEventListener("focusin", keep);
    return () => {
      document.removeEventListener("focusin", keep);
      field.current = null;
    };
  }, []);
  const back = () => {
    const at = before.current;
    return at instanceof HTMLElement && at !== document.body && at.isConnected ? at : true;
  };
  return { field, enter, back };
};

/** One field and everything it finds, without the mouse. The app opens it, usually with ⌘K. */
export function CommandPalette<T>({
  open,
  onOpenChange,
  className,
  backdropClassName,
  ...props
}: CommandPaletteProps<T>) {
  const { field, enter, back } = useFieldAtOnce(open);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop
          className={cn(
            "fixed inset-0 z-(--layer-palette,40) bg-backdrop backdrop-blur-[2px]",
            backdropClassName,
          )}
        />
        <Dialog.Popup
          initialFocus={field}
          finalFocus={back}
          className={cn(
            "fixed top-[max(0.75rem,10dvh)] left-1/2 z-(--layer-palette,50) flex max-h-[80dvh] w-[calc(100vw-1.5rem)] max-w-2xl -translate-x-1/2 flex-col overflow-hidden rounded-xl border border-line bg-surface text-ink shadow-palette outline-none",
            className,
          )}
        >
          <Content {...props} field={enter} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export interface PaletteFiltersProps<T extends string> {
  /** What they choose between, for a screen reader. */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onValueChange: (value: T) => void;
}
/** Which kind of thing to find. Give the palette `onTab`, so that Tab goes through them. */
export const PaletteFilters = <T extends string>({
  label,
  options,
  value,
  onValueChange,
}: PaletteFiltersProps<T>) => (
  // biome-ignore lint/a11y/useSemanticElements: a fieldset brings a frame and can't scroll
  <div
    role="group"
    aria-label={label}
    className="no-scrollbar flex shrink-0 gap-1 overflow-x-auto border-b border-line px-3 py-2"
  >
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={value === option.value}
        ref={(element) => {
          if (value === option.value)
            element?.scrollIntoView({ block: "nearest", inline: "nearest" });
        }}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => onValueChange(option.value)}
        className="h-7 shrink-0 rounded-full px-3 text-soft hover:text-ink aria-pressed:bg-primary/12 aria-pressed:font-medium aria-pressed:text-primary"
      >
        {option.label}
      </button>
    ))}
  </div>
);
