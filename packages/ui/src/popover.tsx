"use client";
import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ReactElement, ReactNode } from "react";
import { cn } from "./cn.tsx";

export interface PopoverProps {
  /** The button that opens it. */
  trigger: ReactElement;
  /** What is in it, for a screen reader. */
  label: string;
  /** Opens as well when it is pointed at. It doesn't take the keyboard then. */
  openOnHover?: boolean;
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
  className?: string;
  children: ReactNode;
}
/** More about something, at the button that opens it. */
export const Popover = ({
  trigger,
  label,
  openOnHover = false,
  align = "end",
  side = "bottom",
  className,
  children,
}: PopoverProps) => (
  <BasePopover.Root>
    <BasePopover.Trigger openOnHover={openOnHover} delay={120} closeDelay={200} render={trigger} />
    <BasePopover.Portal>
      <BasePopover.Positioner
        align={align}
        side={side}
        sideOffset={6}
        collisionPadding={8}
        className="z-50"
      >
        <BasePopover.Popup
          aria-label={label}
          className={cn(
            "w-76 max-w-[calc(100vw-1rem)] animate-fade-in rounded-xl border border-line bg-surface p-2 shadow-panel outline-none",
            className,
          )}
        >
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  </BasePopover.Root>
);
