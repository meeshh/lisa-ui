import { createContext, use } from "react";

/** Inside a `FormControl`, which draws the frame, a control has none of its own. */
export const InControl = createContext<{ label: string } | null>(null);
/** Inside a `FieldGroup` fields touch, with a line between them. */
export const InGroup = createContext(false);
/** Where a form runs to the edges of what it is in, which has a line around it already. */
export const Filled = createContext(false);

const ALONE =
  "h-8 w-full rounded-md border border-field bg-surface px-2.5 transition-colors placeholder:text-soft hover:border-soft focus-visible:border-primary focus-visible:outline-1 focus-visible:outline-offset-0 aria-invalid:border-danger disabled:border-line disabled:text-soft pointer-coarse:h-11";
const FRAMED =
  "block h-10 w-full min-w-0 bg-transparent px-(--cell) outline-none placeholder:text-soft disabled:text-soft pointer-coarse:h-11";

/** How a control looks where it stands: with a frame, or in that of its `FormControl`. */
export const useControl = () => {
  const control = use(InControl);
  return { control, className: control ? FRAMED : ALONE };
};

// Each cell draws the line at its end and bottom, just inside the next one, so cells have no
// background. Lines at the edge fall under the line of the frame.
export const CELL = "-me-px -mb-px border-e border-b border-line";
