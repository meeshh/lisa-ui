"use client";
import { chordsOf, type KeyPress, matches } from "@lisa-ui/utils/keys";
import {
  createContext,
  type ReactNode,
  use,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Dialog } from "./dialog.tsx";
import { Kbd } from "./kbd.tsx";

export interface Shortcut {
  /** As in `@lisa-ui/utils/keys`: "mod+enter", "g o", "?". */
  keys: string;
  name: string;
  /** Under which heading the sheet lists it. */
  group: string;
  run: () => void;
  /** Takes the key only while this holds; otherwise it does what it always does. */
  when?: () => boolean;
  /** Also while typing in a field. */
  typing?: boolean;
  /** Also while a form, question or menu is open. */
  always?: boolean;
  /** Another key for something that is already listed. */
  unlisted?: boolean;
  /** What is on the page does it by itself: only for the list of keys. */
  listedOnly?: boolean;
}
export type ListedShortcut = Pick<Shortcut, "keys" | "name" | "group">;

const WAIT = 1500;
/** A toast has the role of a dialog as well, and the page goes on beside it. */
const OPEN = ":is([role=dialog],[role=alertdialog]):not([data-toast]),[role=menu]";
const AREA = "[data-shortcuts]";
const ONLY_MODIFIERS = ["Shift", "Control", "Alt", "Meta"];

const isShown = (element: HTMLElement) =>
  element.offsetParent !== null && !element.matches(":disabled,[aria-disabled=true],[inert] *");
/** Where a single key has to type and not do something. */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.matches(
      "textarea,select,[role=combobox],input:not([type=checkbox],[type=radio],[type=button],[type=submit],[type=range])",
    ));

/** The keys of one area. Kept outside React, because a key may come between two renders. */
const createKeys = (pageGroup: string) => {
  const registered = new Set<Shortcut>();
  const listeners = new Set<() => void>();
  let area: HTMLElement | null = null;
  let begun: Shortcut[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  const setBegun = (next: Shortcut[]) => {
    clearTimeout(timer);
    if (next.length) timer = setTimeout(() => setBegun([]), WAIT);
    else if (!begun.length) return;
    begun = next;
    for (const listener of listeners) listener();
  };
  const buttons = () =>
    [...(area?.querySelectorAll<HTMLElement>("[data-key]") ?? [])].filter(isShown);
  const startsWith = (keys: string, event: KeyPress) => {
    const [first] = chordsOf(keys);
    return first !== undefined && matches(first, event);
  };
  /** What was pressed second, such as the O of "g o". */
  const second = (event: KeyPress) =>
    begun.find(({ keys }) => {
      const chord = chordsOf(keys)[1];
      return chord && matches(chord, event);
    });
  const pressed = (event: KeyboardEvent): (() => void) | Shortcut[] => {
    const open = document.querySelector(OPEN) !== null;
    const typing = isTyping(event.target);
    const free = !open && !typing;
    const next = free ? second(event) : undefined;
    if (next) return next.run;
    const button = free
      ? buttons().find(({ dataset }) => startsWith(dataset.key ?? "", event))
      : undefined;
    if (button)
      return () => {
        button.focus();
        button.click();
      };
    const starts = [...registered].filter(
      (one) =>
        !one.listedOnly &&
        (!open || one.always) &&
        (!typing || one.typing) &&
        startsWith(one.keys, event) &&
        (one.when?.() ?? true),
    );
    // What the page says itself wins over what works everywhere.
    const whole = starts.filter(({ keys }) => !keys.includes(" "));
    return (whole.find(({ group }) => group === pageGroup) ?? whole[0])?.run ?? starts;
  };
  /** Not for a key pressed in the area of another one. */
  const isMine = (target: EventTarget | null) => {
    const other = target instanceof Element ? target.closest(AREA) : null;
    return !other || other === area;
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || ONLY_MODIFIERS.includes(event.key)) return;
    if (!isMine(event.target)) return;
    const found = pressed(event);
    const runs = typeof found === "function";
    setBegun(runs ? [] : found);
    if (!runs && !found.length) return;
    event.preventDefault();
    if (runs) found();
  };
  return {
    add: (shortcut: Shortcut) => {
      registered.add(shortcut);
      return () => {
        registered.delete(shortcut);
      };
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    begun: () => begun,
    /** Everything that works right now. */
    listed: (): ListedShortcut[] => [
      ...buttons().map((button) => ({
        keys: button.dataset.key ?? "",
        name: button.getAttribute("aria-label") ?? button.textContent?.trim() ?? "",
        group: pageGroup,
      })),
      ...[...registered].filter((one) => !one.unlisted && (one.when?.() ?? true)),
    ],
    listen: (element: HTMLElement | null) => {
      if (!element) return;
      area = element;
      addEventListener("keydown", onKey);
      return () => {
        removeEventListener("keydown", onKey);
        setBegun([]);
        area = null;
      };
    },
  };
};

const Keys = createContext<ReturnType<typeof createKeys> | null>(null);
const useKeys = () => {
  const keys = use(Keys);
  if (!keys) throw new Error("Shortcuts need a <Shortcuts> around them.");
  return keys;
};

export interface ShortcutsProps {
  /** The heading for keys of buttons, and the group that wins where two have the same key. */
  pageGroup?: string;
  children: ReactNode;
}
/** Has the one listener for all keys in it. Put it around the app, once. */
export const Shortcuts = ({ pageGroup = "This page", children }: ShortcutsProps) => {
  const [keys] = useState(() => createKeys(pageGroup));
  return (
    <Keys value={keys}>
      <div data-shortcuts ref={keys.listen} className="contents">
        {children}
      </div>
    </Keys>
  );
};

/** Work while the component is there. `run` and `when` are always the latest ones. */
export function useShortcuts(shortcuts: readonly Shortcut[]) {
  const { add } = useKeys();
  const latest = useRef(shortcuts);
  useEffect(() => {
    latest.current = shortcuts;
  });
  const names = shortcuts.map(({ keys, name }) => `${keys}\n${name}`).join("\n\n");
  // biome-ignore lint/correctness/useExhaustiveDependencies: they are other ones once a name changes
  useEffect(() => {
    const away = latest.current.map((shortcut, at) =>
      add({
        ...shortcut,
        run: () => latest.current[at]?.run(),
        when: () => latest.current[at]?.when?.() ?? true,
      }),
    );
    return () => {
      for (const remove of away) remove();
    };
  }, [add, names]);
}

const ARIA: Record<string, string> = {
  enter: "Enter",
  escape: "Escape",
  backspace: "Backspace",
  arrowup: "ArrowUp",
  arrowdown: "ArrowDown",
  arrowleft: "ArrowLeft",
  arrowright: "ArrowRight",
};
/** How a screen reader wants them: ⌘ and Ctrl are two ways to press the same. */
const ariaKeys = (keys: string) => {
  const [chord] = chordsOf(keys);
  if (!chord) return "";
  const rest = [chord.alt && "Alt", chord.shift && "Shift", ARIA[chord.key] ?? chord.key]
    .filter(Boolean)
    .join("+");
  return chord.mod ? `Meta+${rest} Control+${rest}` : rest;
};
/** One key for a button, which is listed by its own words: `<Button {...keyFor("n")}>`. */
export const keyFor = (keys: string) => ({ "data-key": keys, "aria-keyshortcuts": ariaKeys(keys) });

export interface ShortcutSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  /** Groups in this order come first. */
  order?: readonly string[];
}
const Listed = ({ order = [] }: Pick<ShortcutSheetProps, "order">) => {
  const { listed } = useKeys();
  // What worked when it was opened: the sheet itself changes that.
  const [all] = useState(listed);
  const groups = Map.groupBy(all, ({ group }) => group);
  const names = [...new Set([...order, ...groups.keys()])].filter((name) => groups.has(name));
  return (
    <div className="grid gap-5">
      {names.map((group) => (
        <section key={group}>
          <h3 className="mb-1 text-soft">{group}</h3>
          <ul>
            {groups.get(group)?.map(({ keys, name }) => (
              <li key={`${keys} ${name}`} className="flex items-center justify-between gap-4 py-1">
                {name} <Kbd keys={keys} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};
/** Every key that works here now. Usually opened with `?`. */
export const ShortcutSheet = ({
  title = "Keyboard shortcuts",
  description = "What works on this page.",
  order,
  ...props
}: ShortcutSheetProps) => (
  <Dialog title={title} description={description} {...props}>
    <Listed {...(order ? { order } : {})} />
  </Dialog>
);

const NONE: Shortcut[] = [];
/** After the first of two keys, such as G: what each next one does. Once, beside the app. */
export const ShortcutHint = () => {
  const { subscribe, begun } = useKeys();
  const next = useSyncExternalStore(subscribe, begun, () => NONE);
  return (
    <div role="status">
      {next.length ? (
        <div className="fixed bottom-4 left-1/2 z-(--layer-toast,50) flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap gap-x-4 gap-y-2 rounded-lg border border-line bg-surface px-4 py-3 text-ink shadow-popup">
          {next.map(({ keys, name }) => (
            <span key={keys} className="flex items-center gap-1.5">
              <Kbd keys={keys.split(" ")[1] ?? ""} /> {name}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
};
