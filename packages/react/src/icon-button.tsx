"use client";
import { Button, type ButtonProps } from "./button.tsx";
import { cn } from "./cn.tsx";
import { Tooltip } from "./tooltip.tsx";

export interface IconButtonProps extends ButtonProps {
  /** What it does: its name, and the tooltip for who can see the icon. */
  label: string;
  /** For what is on or off. The label stays the same: a screen reader adds which one it is. */
  pressed?: boolean | undefined;
}
/** A button that is only an icon. */
export const IconButton = ({ label, pressed, className, ...props }: IconButtonProps) => (
  <Tooltip content={label}>
    <Button
      variant="ghost"
      aria-label={label}
      aria-pressed={pressed}
      className={cn(
        "size-8 px-0 pointer-coarse:size-10 aria-pressed:bg-primary/12 aria-pressed:text-primary aria-pressed:hover:bg-primary/18 forced-colors:aria-pressed:border forced-colors:aria-pressed:border-[Highlight]",
        className,
      )}
      {...props}
    />
  </Tooltip>
);
