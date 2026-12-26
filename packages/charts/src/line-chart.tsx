"use client";
import { colorAt } from "./internal/color.ts";
import {
  ChartFrame,
  type ChartProps,
  type ChartSeries,
  type Layout,
  type Seen,
  writeNumber,
} from "./internal/frame.tsx";
import { runsOf } from "./internal/runs.ts";
import { everyOf, scaleOf } from "./internal/scale.ts";

export type { ChartColor } from "./internal/color.ts";
export type { ChartGuide, ChartLabels, ChartSeries } from "./internal/frame.tsx";

/** Room for a dot at the ends. */
const EDGE = 6;

interface LineProps {
  series: ChartSeries;
  color: string;
  x: (at: number) => number;
  y: (value: number) => number;
  /** Where an area ends below. */
  ground: number | null;
  faint: boolean;
}
const Line = ({ series, color, x, y, ground, faint }: LineProps) => (
  <g data-line={series.key} opacity={faint ? 0.18 : 1}>
    {runsOf(series.values).map((run) => {
      const [first, last] = [run[0], run.at(-1)];
      if (!first || !last) return null;
      const path = `M${run.map(({ at, value }) => `${x(at)} ${y(value)}`).join("L")}`;
      // One value between two gaps has no line.
      if (run.length === 1)
        return <circle key={first.at} cx={x(first.at)} cy={y(first.value)} r={3} fill={color} />;
      return (
        <g key={first.at}>
          {ground === null ? null : (
            <path
              d={`${path}L${x(last.at)} ${ground}L${x(first.at)} ${ground}Z`}
              fill={color}
              opacity={0.12}
            />
          )}
          <path
            d={path}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>
      );
    })}
  </g>
);

export interface LineChartProps extends ChartProps {
  /** Fills what is under the lines, and starts at zero. For one or two. */
  area?: boolean;
  /** Starts at zero, where how much it is counts as well as how it changes. */
  fromZero?: boolean;
  /** How far along each label is, such as its time, where they aren't evenly apart. */
  positions?: readonly number[] | undefined;
}
/** For what changes over time. A null is a gap in the line. */
export const LineChart = ({
  area = false,
  fromZero = false,
  positions,
  ...props
}: LineChartProps) => {
  const { labels, series, guides = [], format = writeNumber, formatTick = format } = props;
  const count = labels.length;
  const height = props.height ?? 220;
  const known = series.flatMap(({ values }) => values.filter((value) => value !== null));
  const scale = scaleOf(
    [...known, ...guides.map(({ value }) => value)],
    Math.max(2, Math.floor(height / 48)),
    // What is filled is read as an amount.
    area || fromZero,
  );
  const y = (value: number) => height - 1 - scale.at(value) * (height - 9);
  const first = positions?.[0] ?? 0;
  const span = (positions?.[count - 1] ?? count - 1) - first;

  const layout = (seen: Seen): Layout => {
    const { width } = seen;
    const x = (at: number) =>
      span ? EDGE + (((positions?.[at] ?? at) - first) / span) * (width - 2 * EDGE) : width / 2;
    const every = everyOf(labels, width / Math.max(1, count));
    let end = Number.NEGATIVE_INFINITY;
    const foot = labels.flatMap((text, at) => {
      // Those that aren't evenly apart could still run into each other.
      if (at % every || (positions && x(at) < end)) return [];
      end = x(at) + every * (width / Math.max(1, count)) * 0.9;
      return [{ key: `${at}`, text, at: x(at) }];
    });
    const { at: pointed } = seen;
    return {
      height,
      side: scale.ticks.map((tick) => ({ key: `${tick}`, text: formatTick(tick), at: y(tick) })),
      foot,
      notes: guides.map(({ name, value }) => ({
        ...{ key: name, text: `${name} ${format(value)}`, x: width },
        ...{ y: y(value) - 2, place: "over" as const },
      })),
      indexAt: (to) =>
        labels.reduce(
          (near, _, at) => (Math.abs(x(at) - to) < Math.abs(x(near) - to) ? at : near),
          0,
        ),
      tip: (at) =>
        x(at) < width / 2
          ? { top: 4, insetInlineStart: x(at) + 12 }
          : { top: 4, insetInlineEnd: width - x(at) + 12 },
      marks: (
        <>
          {scale.ticks.map((tick) => (
            <line
              key={tick}
              {...{ x1: 0, x2: width, y1: y(tick), y2: y(tick) }}
              className={tick === 0 ? "stroke-field" : "stroke-line"}
              shapeRendering="crispEdges"
            />
          ))}
          {guides.map(({ name, value }) => (
            <line
              key={name}
              {...{ x1: 0, x2: width, y1: y(value), y2: y(value) }}
              className="stroke-soft"
              strokeWidth={1.5}
              strokeDasharray="6 4"
            />
          ))}
          {pointed === null ? null : (
            <line
              {...{ x1: x(pointed), x2: x(pointed), y1: 0, y2: height }}
              className="stroke-field"
            />
          )}
          {series.map((one, index) => (
            <Line
              key={one.key}
              series={one}
              color={colorAt(one.color, index)}
              x={x}
              y={y}
              ground={area ? y(Math.max(0, scale.ticks[0] ?? 0)) : null}
              faint={seen.faint(one.key)}
            />
          ))}
          {pointed === null
            ? null
            : series.map(({ key, values, color }, index) => {
                const value = values[pointed];
                return typeof value === "number" && !seen.faint(key) ? (
                  <circle
                    key={key}
                    cx={x(pointed)}
                    cy={y(value)}
                    r={5}
                    fill={colorAt(color, index)}
                    className="stroke-surface"
                    strokeWidth={2}
                  />
                ) : null;
              })}
        </>
      ),
    };
  };
  return <ChartFrame {...props} line layout={layout} />;
};
