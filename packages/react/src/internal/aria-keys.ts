import { chordsOf } from "@lisa-ui/utils/keys";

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
export const ariaKeys = (keys: string) => {
  const [chord] = chordsOf(keys);
  if (!chord) return "";
  const rest = [chord.alt && "Alt", chord.shift && "Shift", ARIA[chord.key] ?? chord.key]
    .filter(Boolean)
    .join("+");
  return chord.mod ? `Meta+${rest} Control+${rest}` : rest;
};
