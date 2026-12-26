import type { ComponentProps } from "react";
import { cn } from "./cn.tsx";
import { type VariantProps, variants } from "./internal/variants.ts";

const badge = variants(
  "inline-flex min-w-[1.5em] items-center justify-center rounded-full px-1.5 text-[0.85em] leading-normal font-semibold tabular-nums",
  {
    variants: {
      tone: {
        new: "bg-tertiary text-on-fill",
        primary: "bg-primary-fill text-on-primary",
        neutral: "bg-raised text-soft",
      },
    },
    defaultVariants: { tone: "new" },
  },
);

export interface CountBadgeProps
  extends Omit<ComponentProps<"span">, "children">,
    VariantProps<typeof badge> {
  /** Nothing shows for 0, or while it isn't known yet. */
  count: number | undefined;
  /** What is counted, behind the number for a screen reader: "unread". */
  label: string;
  /** Above it, it only says that there are more, such as 99+. */
  max?: number;
}
/** How many wait, beside the name of what they are in. */
export const CountBadge = ({
  count,
  label,
  max = 99,
  tone,
  className,
  ...props
}: CountBadgeProps) =>
  count ? (
    <span className={cn(badge({ tone }), className)} {...props}>
      <span aria-hidden>{count > max ? `${max}+` : count}</span>
      <span className="sr-only">
        {count} {label}
      </span>
    </span>
  ) : null;
