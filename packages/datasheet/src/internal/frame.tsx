import { Tooltip } from "@base-ui/react/tooltip";
import { cn } from "@lisa-ui/react/cn";
import { CircleAlert } from "lucide-react";
import type { ReactNode, RefObject } from "react";
import { SheetCell } from "../datasheet.tsx";
import { HATCH } from "./hatch.ts";
import { LINE } from "./line.ts";

/**
 * A ring over the lines around the cell, in one piece, so that it is as thick on every side. In the
 * corners of the last row it goes round with the panel, whose `--corner` it is; at the start less
 * so, after the coloured edge.
 */
const RING = [
  // Over its neighbours, and under what is pinned (`SheetCell`).
  "overflow-visible has-[[data-sheet-cell]:focus]:z-1 has-data-popup-open:z-1",
  // Over whatever colour the cell has, which hides what scrolls under it where it is pinned.
  "hover:bg-[image:linear-gradient(var(--tint),var(--tint))] [--tint:color-mix(in_oklch,var(--primary)_6%,transparent)]",
  "after:pointer-events-none after:absolute after:-inset-px after:border-2 after:border-[color:var(--cell-ring,transparent)] last:after:end-0",
  "group-last/row:first:after:rounded-es-[calc(var(--corner,0px)-2px)] group-last/row:last:after:rounded-ee-(--corner,0px)",
  "data-invalid:[--cell-ring:var(--danger)] has-[[data-sheet-cell]:focus]:[--cell-ring:var(--primary)]! has-data-popup-open:[--cell-ring:var(--primary)]!",
].join(" ");

/** A place of its own for an icon or a sign, which nothing else may take. */
export const Slot = ({ children, id }: { children: ReactNode; id?: string | undefined }) => (
  <span id={id} className="flex shrink-0 items-center text-(--sign,var(--soft)) [&_svg]:size-4">
    {children}
  </span>
);

/** What is wrong, in words, while the keyboard is there. */
const Message = ({ at, children }: { at: RefObject<Element | null>; children: string }) => (
  <Tooltip.Root open>
    <Tooltip.Portal>
      <Tooltip.Positioner
        anchor={at}
        side="bottom"
        align="start"
        sideOffset={4}
        className="z-(--layer-tooltip,60)"
      >
        <Tooltip.Popup
          aria-hidden
          className="max-w-64 rounded-md border border-danger bg-surface px-2 py-1 text-[0.9em] text-danger shadow-popup"
        >
          {children}
        </Tooltip.Popup>
      </Tooltip.Positioner>
    </Tooltip.Portal>
  </Tooltip.Root>
);

interface FrameProps {
  column: string;
  toggleLabel?: string | undefined;
  /** Before the content, at the start of the cell. */
  start?: ReactNode;
  end?: ReactNode;
  error?: string | undefined;
  errorId?: string;
  /** The cell somebody is in, to say there what is wrong. */
  messageAt?: RefObject<Element | null> | undefined;
  /** For a control that stays in the cell while it is locked, such as a box to tick. */
  locked?: boolean;
  children: ReactNode;
}
/** A cell somebody can change: a click anywhere in it goes to its control. */
export const CellFrame = (props: FrameProps) => {
  const { column, toggleLabel, start, end, error, errorId, messageAt, locked, children } = props;
  return (
    <SheetCell
      column={column}
      flush
      data-invalid={error ? "" : undefined}
      aria-disabled={locked || undefined}
      data-sheet-locked={locked ? "" : undefined}
      className={locked ? HATCH : RING}
      {...(toggleLabel ? { toggleLabel } : {})}
    >
      {/* biome-ignore lint/a11y/noLabelWithoutControl: the control in it has a name of its own */}
      <label className={`flex ${LINE} ${locked ? "" : "cursor-text"} items-center gap-2 px-2.5`}>
        {start}
        {children}
        {end}
        {error ? (
          <span className="shrink-0 text-danger">
            <CircleAlert aria-hidden className="size-4" />
          </span>
        ) : null}
      </label>
      {error ? (
        <span id={errorId} className="sr-only">
          {error}
        </span>
      ) : null}
      {error && messageAt ? <Message at={messageAt}>{error}</Message> : null}
    </SheetCell>
  );
};
/** The same places in a cell that is only read. */
export const ReadCell = ({
  column,
  toggleLabel,
  start,
  end,
  quiet,
  numeric = false,
  className,
  children,
}: FrameProps & {
  /** Usually typed in, and locked now. */
  quiet: boolean;
  numeric?: boolean;
  /** Of the text, as that of a cell somebody can type in is. */
  className?: string | undefined;
}) => (
  <SheetCell
    column={column}
    flush
    aria-readonly
    aria-disabled={quiet || undefined}
    data-sheet-locked={quiet ? "" : undefined}
    className={quiet ? HATCH : ""}
    {...(toggleLabel ? { toggleLabel } : {})}
  >
    <span className="flex items-start gap-2 px-2.5 py-2">
      <span className="flex h-[1lh] items-center gap-2 empty:hidden">{start}</span>
      <span
        className={cn("min-w-0 flex-1", numeric ? "truncate text-end" : "break-words", className)}
      >
        {children}
      </span>
      <span className="flex h-[1lh] items-center gap-2 empty:hidden">{end}</span>
    </span>
  </SheetCell>
);
