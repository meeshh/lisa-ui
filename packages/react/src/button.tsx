"use client";
import { Button as BaseButton } from "@base-ui/react/button";
import { LoaderCircle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn.tsx";
import { type VariantProps, variants } from "./internal/variants.ts";

/** The look of a button, for what can't be a `Button` itself. */
export const buttonVariants = variants(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors",
    "disabled:pointer-events-none disabled:opacity-45 data-disabled:pointer-events-none data-disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0",
    "has-[>[data-button-label]]:aspect-square has-[>[data-button-label]]:px-0 @xl:has-[>[data-button-label]]:aspect-auto @xl:has-[>[data-button-label]]:px-3",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-primary-fill text-on-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] hover:bg-primary-hover",
        secondary: "border border-field bg-surface hover:bg-raised",
        neutral: "bg-raised text-ink hover:bg-[color-mix(in_oklch,var(--ink)_10%,var(--raised))]",
        ghost: "text-soft hover:bg-raised hover:text-ink",
        danger: "bg-danger text-on-fill hover:bg-danger/90",
      },
      size: { default: "h-8 px-3 pointer-coarse:h-10", small: "h-7 px-2" },
    },
    defaultVariants: { variant: "secondary", size: "default" },
  },
);

export interface ButtonProps
  extends Omit<ComponentProps<typeof BaseButton>, "className">,
    VariantProps<typeof buttonVariants> {
  className?: string | undefined;
  /** Something it started is still running: it shows that, and can't be pressed again. */
  busy?: boolean | undefined;
}

/**
 * Something that happens here. For a link that looks like one, give `render` the link and
 * `nativeButton={false}`.
 */
export const Button = ({
  variant = "secondary",
  size,
  busy,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) => (
  <BaseButton
    disabled={disabled || busy}
    aria-busy={busy || undefined}
    data-variant={variant}
    className={cn(buttonVariants({ variant, size }), className)}
    {...props}
  >
    {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
    {children}
  </BaseButton>
);

/**
 * The words of a button that has an icon: where its container is narrow only the icon shows, and the
 * words are still its name. Not where the icon alone would leave people guessing.
 */
export const ButtonLabel = ({ children }: { children: ReactNode }) => (
  <span data-button-label className="sr-only @xl:not-sr-only @xl:whitespace-nowrap">
    {children}
  </span>
);
