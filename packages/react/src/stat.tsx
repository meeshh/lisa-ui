import type { ReactNode } from "react";
import { cn } from "./cn.tsx";
import { IconChip, type IconChipProps } from "./icon-chip.tsx";

export interface StatProps {
  name: ReactNode;
  value: ReactNode;
  /** What it is made of, in a line under it. */
  under?: ReactNode;
  icon?: ReactNode;
  tone?: IconChipProps["tone"];
  className?: string;
}
/** One figure with its name. */
export const Stat = ({ name, value, under, icon, tone, className }: StatProps) => (
  <div className={cn("panel min-w-0 px-4 py-3", className)}>
    <div className="flex items-center justify-between gap-2">
      <p className="truncate text-soft">{name}</p>
      {icon ? <IconChip tone={tone}>{icon}</IconChip> : null}
    </div>
    <p className="truncate text-lg font-semibold tracking-tight tabular-nums @5xl:text-xl">
      {value}
    </p>
    <p className="min-h-5 truncate text-soft tabular-nums">{under}</p>
  </div>
);
/** Figures beside each other, two in a row on a narrow page. */
export const StatGroup = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-2 gap-3 @4xl:auto-cols-fr @4xl:grid-flow-col @4xl:grid-cols-none">
    {children}
  </div>
);
