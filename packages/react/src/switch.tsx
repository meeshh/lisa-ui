"use client";
import { Switch as Base } from "@base-ui/react/switch";
import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn.tsx";
import { Choice } from "./internal/choice.tsx";

export interface SwitchProps
  extends Omit<ComponentProps<typeof Base.Root>, "className" | "children" | "onCheckedChange"> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** What is on or off. Without it, it needs an `aria-label` or `aria-labelledby`. */
  label?: ReactNode;
  helperText?: ReactNode;
  className?: string | undefined;
}

const Track = ({ onCheckedChange, className, ...props }: Omit<SwitchProps, "label">) => (
  <Base.Root
    onCheckedChange={(checked) => onCheckedChange(checked)}
    className={cn(
      "group/switch relative inline-flex h-[20px] w-[36px] shrink-0 cursor-pointer items-center rounded-full border border-[color-mix(in_oklch,var(--soft)_80%,var(--surface))] bg-surface p-[2px] transition-colors hover:border-primary",
      "data-checked:border-primary data-checked:bg-primary data-disabled:cursor-default data-disabled:opacity-45 data-disabled:hover:border-soft forced-colors:data-checked:bg-[Highlight]",
      // Fingers get more than there is to see.
      "pointer-coarse:before:absolute pointer-coarse:before:-inset-x-0.5 pointer-coarse:before:-inset-y-[11px]",
      className,
    )}
    {...props}
  >
    <Base.Thumb className="grid size-[14px] place-items-center rounded-full bg-soft transition-[translate,background-color] duration-150 data-checked:translate-x-[16px] data-checked:bg-on-fill rtl:data-checked:-translate-x-[16px] forced-colors:bg-[ButtonText]">
      <Check
        aria-hidden
        strokeWidth={3.5}
        className="size-[10px] text-primary opacity-0 group-data-checked/switch:opacity-100"
      />
    </Base.Thumb>
  </Base.Root>
);

/** On or off, and it works at once. What waits until a form is saved is a `Checkbox`. */
export const Switch = ({ label, helperText, className, ...props }: SwitchProps) =>
  label ? (
    <Choice label={label} helperText={helperText} className={className}>
      {(names) => <Track {...names} {...props} />}
    </Choice>
  ) : (
    <Track className={className} {...props} />
  );
