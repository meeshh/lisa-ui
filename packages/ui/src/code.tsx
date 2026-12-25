import type { ComponentProps } from "react";
import { cn } from "./cn.tsx";

/** Codes and numbers of things, set so that 0/O and 1/l can't be mixed up. */
export const Code = ({ className, ...props }: ComponentProps<"span">) => (
  <span className={cn("font-mono text-[0.95em] tracking-tight", className)} {...props} />
);
