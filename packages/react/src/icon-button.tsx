"use client";
import { Button, type ButtonProps } from "./button.tsx";
import { cn } from "./cn.tsx";
import { Tooltip } from "./tooltip.tsx";

export interface IconButtonProps extends ButtonProps {
  /** What it does: its name, and the tooltip for who can see the icon. */
  label: string;
}
/** A button that is only an icon. */
export const IconButton = ({ label, className, ...props }: IconButtonProps) => (
  <Tooltip content={label}>
    <Button
      variant="ghost"
      aria-label={label}
      className={cn("size-8 px-0 pointer-coarse:size-10", className)}
      {...props}
    />
  </Tooltip>
);
