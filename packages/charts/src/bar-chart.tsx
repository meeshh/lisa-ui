"use client";
import { colorAt } from "./internal/color.ts";
import {
  ChartFrame,
  type ChartGuide,
  type ChartProps,
  type ChartSeries,
  type Layout,
  type Seen,
  writeNumber,
} from "./internal/frame.tsx";
import { everyOf, type Scale, scaleOf, widthOf } from "./internal/scale.ts";

export type { ChartColor } from "./internal/color.ts";
export type { ChartGuide, ChartLabels, ChartSeries } from "./internal/frame.tsx";

/** Between bars that touch. */
const GAP = 2;
const THICKEST = 24;

interface Bar {
  key: string;
  series: string;
  color: string;
  /** Which label, and which of the bars beside each other there. */
  at: number;
  lane: number;
  from: number;
  to: number;
  /** Nothing goes on from it. */
  tip: boolean;
}
const sideBySide = (series: readonly ChartSeries[]): Bar[] =>
  series.flatMap(({ key, values, color }, lane) =>
    values.flatMap((value, at) =>
      value === null
        ? []
        : [
            {
              ...{ key: `${key} ${at}`, series: key, color: colorAt(color, lane) },
              ...{ at, lane, from: 0, to: value, tip: true },
            },
          ],
    ),
  );
/** What is below zero goes down from there, apart from what is above. */
const onTop = (series: readonly ChartSeries[], count: number): Bar[] =>
  Array.from({ length: count }, (_, at) => {
    const ends = { up: 0, down: 0 };
    const bars = series.flatMap(({ key, values, color }, index): Bar[] => {
      const value = values[at];
      if (!value) return [];
      const way = value > 0 ? "up" : "down";
      const from = ends[way];
      ends[way] += value;
      return [
        {
          ...{ key: `${key} ${at}`, series: key, color: colorAt(color, index) },
          ...{ at, lane: 0, from, to: ends[way], tip: false },
        },
      ];
    });
    return bars.map((bar) => ({ ...bar, tip: bar.to === ends[bar.to > 0 ? "up" : "down"] }));
  }).flat();

/** Square where it starts, and round where it ends. `a` is across the bar and `v` along it. */
const shapeOf = (
  { from, to, tip }: { from: number; to: number; tip: boolean },
  a: number,
  thick: number,
  lying: boolean,
) => {
  const p = (across: number, along: number) =>
    lying ? `${along} ${across}` : `${across} ${along}`;
  const way = Math.sign(to - from);
  const r = tip ? Math.min(4, Math.abs(to - from), thick / 2) : 0;
  const b = a + thick;
  return `M${p(a, from)}L${p(a, to - way * r)}Q${p(a, to)} ${p(a + r, to)}L${p(b - r, to)}Q${p(b, to)} ${p(b, to - way * r)}L${p(b, from)}Z`;
};

interface Plan {
  bars: readonly Bar[];
  labels: readonly string[];
  guides: readonly ChartGuide[];
  lanes: number;
  lying: boolean;
  /** How long one label is, along the axis they stand on. */
  band: number;
  scale: Scale;
  /** Where a value is, in pixels. */
  along: (value: number) => number;
}
const thickOf = ({ band, lanes }: Plan) =>
  Math.max(1, Math.min(THICKEST, (band * 0.72 - GAP * (lanes - 1)) / lanes));
const acrossOf = (plan: Plan, { at, lane }: Pick<Bar, "at" | "lane">) => {
  const thick = thickOf(plan);
  const all = thick * plan.lanes + GAP * (plan.lanes - 1);
  return (at + 0.5) * plan.band - all / 2 + lane * (thick + GAP);
};

/** A line right through the plot at a value. */
const across = (plan: Plan, value: number, length: number) => {
  const v = plan.along(value);
  return plan.lying ? { x1: v, x2: v, y1: 0, y2: length } : { x1: 0, x2: length, y1: v, y2: v };
};
const Marks = ({ plan, seen, length }: { plan: Plan; seen: Seen; length: number }) => {
  const { bars, band, lying, scale, along, guides } = plan;
  const start = (seen.at ?? 0) * band;
  const thick = thickOf(plan);
  return (
    <>
      {seen.at === null ? null : (
        <rect
          {...(lying
            ? { x: 0, y: start, width: seen.width, height: band }
            : { x: start, y: 0, width: band, height: length })}
          rx={4}
          className="fill-raised"
        />
      )}
      {scale.ticks.map((tick) => (
        <line
          key={tick}
          {...across(plan, tick, lying ? length : seen.width)}
          className={tick === 0 ? "stroke-field" : "stroke-line"}
          shapeRendering="crispEdges"
        />
      ))}
      {bars.map((bar) => {
        const [zero, to] = [along(bar.from), along(bar.to)];
        // What stands on another bar leaves a gap to it.
        const gap = bar.from && Math.abs(to - zero) > GAP + 1 ? Math.sign(to - zero) * GAP : 0;
        return (
          <path
            key={bar.key}
            data-bar={bar.series}
            d={shapeOf({ from: zero + gap, to, tip: bar.tip }, acrossOf(plan, bar), thick, lying)}
            fill={bar.color}
            opacity={seen.faint(bar.series) ? 0.18 : 1}
          />
        );
      })}
      {guides.map(({ name, value }) => (
        <line
          key={name}
          {...across(plan, value, lying ? length : seen.width)}
          className="stroke-soft"
          strokeWidth={1.5}
          strokeDasharray="6 4"
        />
      ))}
    </>
  );
};

const guideNotes = (plan: Plan, width: number, write: (value: number) => string) =>
  plan.guides.map(({ name, value }) => {
    const text = `${name} ${write(value)}`;
    const v = plan.along(value);
    const at = plan.lying ? { x: Math.max(widthOf(text) + 8, v), y: 16 } : { x: width, y: v - 2 };
    return { ...at, key: `guide ${name}`, text, place: "over" as const };
  });
/** Just past the end of a bar, on the side it goes to. */
const pastEnd = (plan: Plan, value: number, middle: number) => {
  const v = plan.along(value);
  const down = value < 0;
  if (plan.lying)
    return { y: middle, x: v + (down ? -6 : 6), place: down ? "before" : "after" } as const;
  return { x: middle, y: v + (down ? 3 : -3), place: down ? "below" : "above" } as const;
};
const valueNotes = (plan: Plan, write: (value: number) => string) =>
  plan.bars
    .map((bar) => ({ bar, text: write(bar.to) }))
    // One that is wider than its place would run into the next.
    .filter(({ text }) => plan.lying || widthOf(text) <= plan.band)
    .map(({ bar, text }) => ({
      ...{ key: bar.key, text },
      ...pastEnd(plan, bar.to, acrossOf(plan, bar) + thickOf(plan) / 2),
    }));

export interface BarChartProps extends ChartProps {
  /** On top of each other, where together they are something. */
  stacked?: boolean;
  /** Lying, for many labels or long ones. It is as high as they need. */
  horizontal?: boolean;
  /** Writes the value at each bar. For one series with few bars. */
  showValues?: boolean;
}
/** To compare amounts. It always starts at zero. */
export const BarChart = ({
  stacked = false,
  horizontal = false,
  showValues = false,
  ...props
}: BarChartProps) => {
  const { labels, series, guides = [], format = writeNumber, formatTick = format } = props;
  const count = labels.length;
  const bars = stacked ? onTop(series, count) : sideBySide(series);
  const values = [...bars.map(({ to }) => to), ...guides.map(({ value }) => value)];
  const lanes = stacked ? 1 : Math.max(1, series.length);
  const written = showValues && series.length === 1;
  const room = written ? Math.max(0, ...bars.map(({ to }) => widthOf(format(to)))) + 10 : 0;
  const below = bars.some(({ to }) => to < 0);
  const plain = { bars, labels, guides, lanes, lying: horizontal };

  const lying = (seen: Seen): Layout => {
    const height = props.height ?? count * Math.max(32, lanes * 14 + 14);
    const scale = scaleOf(values, Math.max(2, Math.floor(seen.width / 90)), true);
    const start = below ? room : 0;
    const long = Math.max(1, seen.width - start - Math.max(room, 8));
    const band = height / Math.max(1, count);
    const plan: Plan = { ...plain, band, scale, along: (value) => start + scale.at(value) * long };
    return {
      height,
      side: labels.map((text, at) => ({ key: `${at}`, text, at: (at + 0.5) * band })),
      foot: scale.ticks.map((tick) => ({
        ...{ key: `${tick}`, text: formatTick(tick), at: plan.along(tick) },
      })),
      notes: [
        ...(written ? valueNotes(plan, format) : []),
        ...guideNotes(plan, seen.width, format),
      ],
      indexAt: (_, y) => Math.floor(y / band),
      tip: (at) => ({
        insetInlineStart: 8,
        ...(at < count / 2 ? { top: (at + 1) * band + 2 } : { bottom: height - at * band + 2 }),
      }),
      marks: <Marks plan={plan} seen={seen} length={height} />,
    };
  };
  const upright = (seen: Seen): Layout => {
    const height = props.height ?? 220;
    const scale = scaleOf(values, Math.max(2, Math.floor(height / 48)), true);
    const [top, bottom] = [written ? 20 : 8, written && below ? 18 : 1];
    const band = seen.width / Math.max(1, count);
    const plan: Plan = {
      ...{ ...plain, band, scale },
      along: (value) => height - bottom - scale.at(value) * (height - top - bottom),
    };
    const every = everyOf(labels, band);
    return {
      height,
      side: scale.ticks.map((tick) => ({
        ...{ key: `${tick}`, text: formatTick(tick), at: plan.along(tick) },
      })),
      foot: labels.flatMap((text, at) =>
        at % every ? [] : [{ key: `${at}`, text, at: (at + 0.5) * band }],
      ),
      notes: [
        ...(written ? valueNotes(plan, format) : []),
        ...guideNotes(plan, seen.width, format),
      ],
      indexAt: (x) => Math.floor(x / band),
      tip: (at) =>
        at < count / 2
          ? { top: 4, insetInlineStart: (at + 1) * band + 4 }
          : { top: 4, insetInlineEnd: seen.width - at * band + 4 },
      marks: <Marks plan={plan} seen={seen} length={height} />,
    };
  };
  return <ChartFrame {...props} layout={horizontal ? lying : upright} />;
};
