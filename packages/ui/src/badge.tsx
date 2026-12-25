import type { ComponentProps } from "react";
import { cn } from "./cn.tsx";
import { type VariantProps, variants } from "./internal/variants.ts";

const badge = variants(
  "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 font-medium whitespace-nowrap",
  {
    variants: {
      tone: {
        neutral: "bg-raised text-soft",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        danger: "bg-danger/12 text-danger",
        info: "bg-secondary/12 text-secondary",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export interface BadgeProps extends ComponentProps<"span">, VariantProps<typeof badge> {}

/** Where something stands: always a word, with a colour to find it by. */
export const Badge = ({ tone, className, children, ...props }: BadgeProps) => (
  <span className={cn(badge({ tone }), className)} {...props}>
    <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />
    {children}
  </span>
);
