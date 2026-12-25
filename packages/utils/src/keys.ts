/**
 * How shortcuts are written: `+` joins keys pressed together, a space separates one after the other.
 * `mod` is ⌘ on a Mac and Ctrl elsewhere, and `alt` is ⌥ there: "mod+enter", "alt+arrowup",
 * "g o", "?".
 */
export interface Chord {
  key: string;
  mod: boolean;
  shift: boolean;
  alt?: boolean;
}
/** What `matches` reads of a keyboard event, the browser's or React's. */
export type KeyPress = Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">;

const NAMES: Record<string, string> = {
  escape: "Esc",
  enter: "↵",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  backspace: "⌫",
  space: "Space",
};

/** Whether this browser runs on an Apple device. False on a server. */
export const isMac = () =>
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

export const chordsOf = (keys: string): Chord[] =>
  keys.split(" ").map((text) => {
    const parts = text.toLowerCase().split("+");
    return {
      key: parts.at(-1) ?? "",
      mod: parts.includes("mod"),
      shift: parts.includes("shift"),
      alt: parts.includes("alt"),
    };
  });

/** Symbols go by the character alone: `/` is ⇧7 and `]` is ⌥9 on some keyboards. */
const isSymbol = (key: string) => key.length === 1 && !/[a-z0-9]/.test(key);

export function matches({ key, mod, shift, alt = false }: Chord, event: KeyPress, mac = isMac()) {
  if (event.key.toLowerCase() !== key) return false;
  // AltGr counts as Ctrl and Alt together on Windows.
  if (isSymbol(key) && event.altKey) return !mod;
  if ((mac ? event.metaKey : event.ctrlKey) !== mod) return false;
  if (mac ? event.ctrlKey : event.metaKey) return false;
  return isSymbol(key) || (event.altKey === alt && event.shiftKey === shift);
}

/** The keys to draw, one cap each. */
export const capsOf = (keys: string, mac = isMac()) =>
  chordsOf(keys).map(({ key, mod, shift, alt }) => {
    const name = NAMES[key] ?? key.toUpperCase();
    const before = [
      alt && (mac ? "⌥" : "Alt"),
      mod && (mac ? "⌘" : "Ctrl"),
      shift && (mac ? "⇧" : "Shift"),
    ].filter(Boolean);
    return [...before, name].join(mac ? "" : " ");
  });
