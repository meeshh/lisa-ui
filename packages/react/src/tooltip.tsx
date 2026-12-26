"use client";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { type ReactElement, type ReactNode, useState } from "react";
import { cn } from "./cn.tsx";

export interface TooltipProps {
  /** A few words. Never the only place for something: fingers can't point at it. */
  content: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  /** The one control it is about, which has a name of its own. */
  children: ReactElement;
  /** How long somebody points at it before it shows, in milliseconds; Base UI's 600 without it. */
  delay?: number;
  className?: string;
}
/** Shows a few words while a control is pointed at or has the keyboard. */
export const Tooltip = ({ content, side = "bottom", children, delay, className }: TooltipProps) => {
  const [open, setOpen] = useState(false);
  return (
    <BaseTooltip.Root
      open={open}
      onOpenChange={(next, { reason, cancel, allowPropagation }) => {
        setOpen(next);
        if (reason !== "escape-key") return;
        // Escape hides it, and is still there for what the control is in, such as a dialog.
        cancel();
        allowPropagation();
      }}
    >
      <BaseTooltip.Trigger {...(delay === undefined ? {} : { delay })} render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          side={side}
          sideOffset={4}
          collisionPadding={8}
          className="z-(--layer-tooltip,60)"
        >
          <BaseTooltip.Popup
            className={cn(
              "max-w-64 rounded-md border border-line bg-surface px-2 py-1 text-[0.9em] text-ink shadow-popup",
              className,
            )}
          >
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
};
