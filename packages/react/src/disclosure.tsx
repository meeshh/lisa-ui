"use client";
import { Collapsible as Base } from "@base-ui/react/collapsible";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export interface DisclosureProps {
  /** What is in it: the button that opens it. The same words whether it is open or not. */
  label: ReactNode;
  /** At the end of the button, such as how many there are. */
  hint?: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  disabled?: boolean;
  /** Keeps what was typed in it while it is closed. */
  keepMounted?: boolean;
  children: ReactNode;
  className?: string;
}
/** A part that folds open, for what most people don't need. */
export const Disclosure = ({
  label,
  hint,
  onOpenChange,
  keepMounted = false,
  children,
  ...props
}: DisclosureProps) => (
  <Base.Root onOpenChange={(open) => onOpenChange(open)} {...props}>
    <Base.Trigger className="group/fold flex min-h-7 w-full items-center gap-1.5 rounded-md text-start font-medium data-disabled:opacity-45 pointer-coarse:min-h-10">
      <ChevronRight
        aria-hidden
        className="size-4 shrink-0 text-soft transition-transform group-hover/fold:text-ink group-data-panel-open/fold:rotate-90 rtl:-scale-x-100 rtl:group-data-panel-open/fold:-rotate-90"
      />
      <span className="min-w-0 flex-1">{label}</span>
      {hint ? <span className="shrink-0 font-normal text-soft">{hint}</span> : null}
    </Base.Trigger>
    <Base.Panel
      keepMounted={keepMounted}
      className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-150 data-ending-style:h-0 data-starting-style:h-0"
    >
      {/* Under the words, with room for the ring of what is in it. */}
      <div className="ps-[calc(1rem+0.375rem)] pe-1 pt-1 pb-2">{children}</div>
    </Base.Panel>
  </Base.Root>
);
