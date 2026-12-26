"use client";
import { cn } from "@lisa-ui/react/cn";
import { IconButton } from "@lisa-ui/react/icon-button";
import { X } from "lucide-react";
import type { ReactNode } from "react";

/** Above a list: its search first, then its filters. */
export const TableToolbar = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-3 @2xl:px-6">
    {children}
  </div>
);

export interface TableFooterProps {
  /** Stays in sight while a long list scrolls, except while a `BulkBar` floats there. */
  sticky?: boolean;
  children: ReactNode;
}
/** Under a list: its `Pagination`, and the keys that work in it. What is around it is cut with `overflow-clip`, never `overflow-hidden`. */
export const TableFooter = ({ sticky = true, children }: TableFooterProps) => (
  <div
    className={cn(
      "flex min-h-10 items-center justify-between gap-4 border-t border-line bg-surface px-5 py-2 @2xl:px-6",
      sticky && "sticky bottom-0 z-10 in-[body:has([data-bulk-bar])]:static",
    )}
  >
    {children}
  </div>
);

export interface BulkBarProps {
  /** How many are selected, or how far the action is. Read out when it changes. */
  status: ReactNode;
  onClear: () => void;
  /** Something is running: its buttons are disabled, and a spinner takes the place of the one that selects nothing. */
  busy?: boolean;
  labels?: { bar: string; clear: string };
  /** What can be done with all of them: buttons, `neutral` ones to keep the bar calm. */
  children: ReactNode;
}
const LABELS = { bar: "Actions for what is selected", clear: "Select nothing" };
/**
 * Floats at the bottom of the page while rows are selected. Put it last in a page that is a flex
 * column, so that at its end nothing is left under it.
 */
export const BulkBar = ({
  status,
  onClear,
  busy = false,
  labels = LABELS,
  children,
}: BulkBarProps) => (
  <section
    data-bulk-bar=""
    aria-label={labels.bar}
    className="sticky bottom-6 z-20 mt-auto flex w-max max-w-[calc(100%-2rem)] animate-fade-in flex-wrap items-center gap-x-2 gap-y-1.5 self-center rounded-xl border border-line bg-surface py-2 ps-4 pe-2 shadow-bar"
  >
    <span role="status" className="me-auto pe-3 font-medium tabular-nums">
      {status}
    </span>
    <fieldset disabled={busy} className="contents">
      {children}
    </fieldset>
    <IconButton label={labels.clear} busy={busy} onClick={onClear}>
      {busy ? null : <X aria-hidden />}
    </IconButton>
  </section>
);
