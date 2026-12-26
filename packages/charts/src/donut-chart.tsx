"use client";
import { cn } from "@lisa-ui/react/cn";
import { type ReactNode, useState } from "react";
import { type ChartColor, colorAt } from "./internal/color.ts";
import { writeNumber } from "./internal/frame.tsx";

export type { ChartColor } from "./internal/color.ts";

export interface DonutPart {
  key: string;
  name: string;
  value: number;
  color?: ChartColor | undefined;
}
export interface DonutChartProps {
  /** What it shows. */
  "aria-label": string;
  /** Six at most: the rest is "Other". The biggest first is read best. */
  parts: readonly DonutPart[];
  /** In the middle, such as what all of it comes to. */
  children?: ReactNode;
  format?: (value: number) => string;
  /** How a share is written, from 0 to 1. */
  formatShare?: (share: number) => string;
  className?: string;
}
const RADIUS = 42;
const AROUND = 2 * Math.PI * RADIUS;

/** How a whole is divided, with every part and its amount beside it. To compare amounts, use bars. */
export const DonutChart = ({
  "aria-label": label,
  parts,
  children,
  format = writeNumber,
  formatShare = (share) => `${Math.round(share * 100)}%`,
  className,
}: DonutChartProps) => {
  const [pointed, setPointed] = useState<string | null>(null);
  const whole = parts.reduce((sum, { value }) => sum + Math.max(0, value), 0);
  const shares = parts.map(({ value }) => (whole ? Math.max(0, value) / whole : 0));
  const shown = shares.filter(Boolean).length;
  let start = 0;
  return (
    <div className={cn("@container min-w-0 text-ink", className)}>
      <div className="flex flex-col items-center gap-5 @sm:flex-row">
        <div className="relative size-40 shrink-0">
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            className="size-full -rotate-90 rtl:-scale-y-100"
          >
            {whole ? null : (
              <circle
                cx={50}
                cy={50}
                r={RADIUS}
                fill="none"
                strokeWidth={13}
                className="stroke-raised"
              />
            )}
            {parts.map(({ key, color }, at) => {
              const long = (shares[at] ?? 0) * AROUND;
              const from = start;
              start += long;
              if (!long) return null;
              const seen = shown > 1 ? Math.max(0.6, long - 1.3) : long;
              return (
                <circle
                  key={key}
                  data-part={key}
                  cx={50}
                  cy={50}
                  r={RADIUS}
                  fill="none"
                  stroke={colorAt(color, at)}
                  strokeWidth={13}
                  strokeDasharray={`${seen} ${AROUND - seen}`}
                  strokeDashoffset={-from}
                  opacity={pointed === null || pointed === key ? 1 : 0.3}
                  onPointerEnter={() => setPointed(key)}
                  onPointerLeave={() => setPointed(null)}
                />
              );
            })}
          </svg>
          {children ? (
            <div className="pointer-events-none absolute inset-0 grid place-content-center p-8 text-center">
              {children}
            </div>
          ) : null}
        </div>
        <ul aria-label={label} className="w-full min-w-0 flex-1">
          {parts.map(({ key, name, value, color }, at) => (
            <li
              key={key}
              onPointerEnter={() => setPointed(key)}
              onPointerLeave={() => setPointed(null)}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2 py-1",
                pointed === key && "bg-raised",
              )}
            >
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-sm"
                style={{ background: colorAt(color, at) }}
              />
              <span className="min-w-0 flex-1 truncate">{name}</span>
              <bdi className="font-medium tabular-nums">{format(value)}</bdi>
              <span className="w-10 text-end text-soft tabular-nums">
                {formatShare(shares[at] ?? 0)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
