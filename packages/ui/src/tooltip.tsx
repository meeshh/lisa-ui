"use client";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { type ReactElement, type ReactNode, useState } from "react";

export interface TooltipProps {
  /** A few words. Never the only place for something: fingers can't point at it. */
  content: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  /** The one control it is about, which has a name of its own. */
  children: ReactElement;
}
/** Shows a few words while a control is pointed at or has the keyboard. */
export const Tooltip = ({ content, side = "bottom", children }: TooltipProps) => {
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
      <BaseTooltip.Trigger render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={4} collisionPadding={8} className="z-60">
          <BaseTooltip.Popup className="max-w-64 rounded-md border border-field bg-surface px-2 py-1 text-[0.9em] text-ink shadow-popup">
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
};
