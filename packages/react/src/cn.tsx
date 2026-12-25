import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// It knows Tailwind's own names; those the theme adds are listed here.
const merge = extendTailwindMerge({
  extend: { theme: { shadow: ["popup", "bar", "panel", "drawer", "dialog", "palette"] } },
});

/** Joins classes; of two that say the same thing, the later one wins. */
export const cn = (...parts: ClassValue[]) => merge(clsx(parts));
