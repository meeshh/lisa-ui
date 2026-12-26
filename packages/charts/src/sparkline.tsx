import { cn } from "@lisa-ui/react/cn";
import { type ChartColor, colorAt } from "./internal/color.ts";
import { runsOf } from "./internal/runs.ts";

export type { ChartColor } from "./internal/color.ts";

export interface SparklineProps {
  /** What it shows and which way it goes: nothing else says it to a screen reader. */
  "aria-label": string;
  /** Null where nothing is known. */
  values: readonly (number | null)[];
  color?: ChartColor;
  area?: boolean;
  /** How big it is. */
  className?: string;
}
/** The way something goes, beside its number: a line without axes. */
export const Sparkline = ({
  "aria-label": label,
  values,
  color = "primary",
  area = false,
  className,
}: SparklineProps) => {
  const known = values.filter((value) => value !== null);
  const low = Math.min(...known);
  const span = Math.max(...known) - low;
  const x = (at: number) => (values.length > 1 ? (at / (values.length - 1)) * 100 : 50);
  const y = (value: number) => (span ? 92 - ((value - low) / span) * 84 : 50);
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={cn("h-8 w-24 overflow-visible rtl:-scale-x-100", className)}
    >
      {runsOf(values).map((run) => {
        const [first, last] = [run[0], run.at(-1)];
        if (!first || !last) return null;
        const points = run.map((one) => `${x(one.at)} ${y(one.value)}`).join("L");
        return (
          <g key={first.at}>
            {area ? (
              <path
                d={`M${points}L${x(last.at)} 100L${x(first.at)} 100Z`}
                fill={colorAt(color, 0)}
                opacity={0.12}
              />
            ) : null}
            <path
              // One value alone is a dot.
              d={`M${points}${run.length === 1 ? "h0" : ""}`}
              fill="none"
              stroke={colorAt(color, 0)}
              strokeWidth={run.length === 1 ? 4 : 2}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        );
      })}
    </svg>
  );
};
