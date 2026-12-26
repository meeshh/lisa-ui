"use client";
import { capsOf } from "@lisa-ui/utils/keys";
import {
  ArrowBigUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Command,
  CornerDownLeft,
  Delete,
  type LucideIcon,
  Option,
} from "lucide-react";
import { cn } from "./cn.tsx";

/** Drawn, because fonts place these characters off the middle. */
const GLYPHS: Record<string, LucideIcon> = {
  "↑": ArrowUp,
  "↓": ArrowDown,
  "←": ArrowLeft,
  "→": ArrowRight,
  "↵": CornerDownLeft,
  "⌫": Delete,
  "⌘": Command,
  "⇧": ArrowBigUp,
  "⌥": Option,
};
const Cap = ({ children }: { children: string }) => (
  <span className="inline-flex h-5 min-w-5 items-center justify-center gap-0.5 rounded-sm border border-line bg-surface px-1 text-[0.85em] leading-none">
    {children.split(/([↑↓←→↵⌫⌘⇧⌥])/).map((part) => {
      const Glyph = GLYPHS[part];
      if (!Glyph) return part;
      return (
        <span key={part} className="contents">
          <Glyph aria-hidden className="size-3" />
          <span className="sr-only">{part}</span>
        </span>
      );
    })}
  </span>
);

/** What is held down for all of them, such as Alt with up and down, stands there once. */
const together = (keys: readonly string[], mac?: boolean) => {
  const held = keys.map((one) => one.slice(0, one.lastIndexOf("+") + 1));
  const same = held.every((one) => one === held[0]);
  return keys
    .flatMap((one, at) => capsOf(same && at ? one.slice(held[0]?.length) : one, mac))
    .join("");
};

export interface KbdProps {
  /** As in `@lisa-ui/utils/keys`: "mod+k", "g o". Several belong together, such as up and down. */
  keys: string | readonly string[];
  /** ⌘ instead of Ctrl. Goes by the device; give it where the page is drawn on a server. */
  mac?: boolean;
  className?: string;
}
/** A shortcut as key caps; keys that belong together share one. */
export const Kbd = ({ keys, mac, className }: KbdProps) => (
  <kbd className={cn("inline-flex shrink-0 gap-1 font-sans text-soft", className)}>
    {typeof keys === "string" ? (
      capsOf(keys, mac).map((cap) => <Cap key={cap}>{cap}</Cap>)
    ) : (
      <Cap>{together(keys, mac)}</Cap>
    )}
  </kbd>
);
