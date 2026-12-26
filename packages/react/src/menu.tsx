"use client";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { type ComponentProps, type ReactElement, type ReactNode, useRef } from "react";
import { cn } from "./cn.tsx";
import { POPUP } from "./internal/popup.ts";

export interface MenuProps {
  /** The button that opens it. */
  trigger: ReactElement;
  align?: "start" | "center" | "end";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Where the keyboard goes once it closes, if not back to the button. */
  returnTo?: () => HTMLElement | null | undefined;
  /** `MenuItem`s. */
  children: ReactNode;
  /** For what opens. */
  className?: string;
}
/** What can be done with something, behind one button. */
export const Menu = ({
  trigger,
  align = "end",
  returnTo,
  children,
  className,
  ...props
}: MenuProps) => {
  const button = useRef<HTMLButtonElement>(null);
  return (
    <BaseMenu.Root {...props}>
      <BaseMenu.Trigger ref={button} render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          align={align}
          sideOffset={4}
          collisionPadding={8}
          className="z-(--layer-popup,50)"
        >
          <BaseMenu.Popup
            // Behind a drawer that was opened from here the button is out of use, and the drawer has
            // the keyboard.
            finalFocus={() =>
              button.current?.closest("[inert]") ? false : (returnTo?.() ?? button.current)
            }
            className={cn(POPUP, "min-w-48 p-1", className)}
          >
            {children}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
};

export interface MenuItemProps extends Omit<ComponentProps<typeof BaseMenu.Item>, "className"> {
  /** For what can't simply be changed back. */
  danger?: boolean;
  className?: string;
}
/** An icon and what happens. What isn't possible now stays, `disabled`, and says why. */
export const MenuItem = ({ danger = false, className, ...props }: MenuItemProps) => (
  <BaseMenu.Item
    {...props}
    className={cn(
      "flex items-center gap-2.5 rounded-sm px-2 py-1.5 outline-none data-disabled:opacity-45 data-highlighted:bg-raised [&_svg]:size-4 [&_svg]:text-soft",
      danger && "text-danger [&_svg]:text-danger",
      className,
    )}
  />
);
