import type { ComponentProps } from "react";
import { cn } from "./cn.tsx";
import { type VariantProps, variants } from "./internal/variants.ts";

const chip = variants("grid shrink-0 place-items-center rounded-full", {
  variants: {
    tone: {
      neutral: "bg-raised text-soft",
      ink: "bg-ink/8 text-ink",
      primary: "bg-primary/18 text-primary",
      secondary: "bg-secondary/12 text-secondary",
      success: "bg-success/12 text-success",
      warning: "bg-warning/14 text-warning",
      danger: "bg-danger/12 text-danger",
      green: "bg-accent-green/14 text-accent-green",
      orange: "bg-accent-orange/14 text-accent-orange",
      blue: "bg-accent-blue/14 text-accent-blue",
      pink: "bg-accent-pink/14 text-accent-pink",
    },
    size: {
      small: "size-6 [&_svg]:size-3.5",
      default: "size-7 [&_svg]:size-4",
      large: "size-8 [&_svg]:size-4",
    },
  },
  defaultVariants: { tone: "neutral", size: "default" },
});

export interface IconChipProps extends ComponentProps<"span">, VariantProps<typeof chip> {
  /** What the icon says. Leave it out where the words beside it say the same. */
  label?: string;
}

/** An icon in a tinted circle, for a kind of thing. */
export const IconChip = ({ tone, size, label, className, ...props }: IconChipProps) => (
  <span
    {...(label ? { role: "img", "aria-label": label, title: label } : { "aria-hidden": true })}
    className={cn(chip({ tone, size }), className)}
    {...props}
  />
);
