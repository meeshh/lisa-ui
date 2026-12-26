"use client";
import { cn } from "@lisa-ui/react/cn";
import { IconButton } from "@lisa-ui/react/icon-button";
import { Table2 } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { type ChartColor, colorAt } from "./color.ts";
import { widthOf } from "./scale.ts";

export interface ChartSeries {
  key: string;
  name: string;
  /** One for each label. Null where nothing is known, which isn't 0. */
  values: readonly (number | null)[];
  /** Without it, the next one that can be told from those before. */
  color?: ChartColor | undefined;
}
/** A line to compare with, such as a target or a limit. */
export interface ChartGuide {
  name: string;
  value: number;
}

const LABELS = {
  table: "Show as a table",
  keys: "The arrow keys go through the values",
};
export type ChartLabels = typeof LABELS;

export interface ChartProps {
  /** What it shows. */
  "aria-label": string;
  /** What the values belong to, such as months, in their order. */
  labels: readonly string[];
  /** Eight at most. */
  series: readonly ChartSeries[];
  guides?: readonly ChartGuide[];
  /** How a value is written, with its currency or unit. */
  format?: (value: number) => string;
  /** The same on the axis, where there is less room. */
  formatTick?: ((value: number) => string) | undefined;
  /** Of the part with the marks, in pixels. */
  height?: number | undefined;
  /** New values are on their way: the old marks stay, fainter. */
  busy?: boolean;
  words?: Partial<ChartLabels>;
  className?: string;
}
export const writeNumber = (value: number) => value.toLocaleString("en-US");

interface Text {
  key: string;
  text: string;
  /** From the start of the plot, or from its top. */
  at: number;
}
/** What the tooltip leaves free where there is room: across the plot from its start (x), or down from its top (y). */
export interface TipRoom {
  axis: "x" | "y";
  from: number;
  to: number;
}
/** Where everything goes at one width. Marks count from the left, also from right to left. */
export interface Layout {
  height: number;
  /** Beside the plot, and under it. */
  side: readonly Text[];
  foot: readonly Text[];
  /** Straight on the plot: values at bars, names of guides. */
  notes: readonly { key: string; text: string; x: number; y: number; place: keyof typeof PLACES }[];
  indexAt: (x: number, y: number) => number;
  /** The stretch the tooltip leaves free. */
  tip: (at: number) => TipRoom;
  marks: ReactNode;
}
export interface Seen {
  width: number;
  /** Which label is pointed at. */
  at: number | null;
  /** Whether a series steps back because another one was chosen. */
  faint: (key: string) => boolean;
}

const PLACES = {
  above: "-translate-x-1/2 -translate-y-full rtl:translate-x-1/2",
  below: "-translate-x-1/2 rtl:translate-x-1/2",
  after: "-translate-y-1/2",
  before: "-translate-x-full -translate-y-1/2 rtl:translate-x-full",
  over: "-translate-x-full -translate-y-full rounded-sm bg-surface/85 px-1 text-soft rtl:translate-x-full",
};

/** Follows the width of an element. */
const useWidth = () => {
  const [width, setWidth] = useState(0);
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    const read = () => setWidth(Math.round(element.getBoundingClientRect().width));
    read();
    const watch = new ResizeObserver(read);
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  return [ref, width] as const;
};
const isRtl = (element: HTMLElement) => getComputedStyle(element).direction === "rtl";

/** Where a key goes from here, or undefined when it isn't one of ours. */
const stepTo = (key: string, at: number | null, last: number, rtl: boolean) => {
  if (key === "Home") return 0;
  if (key === "End") return last;
  const onward = key === "ArrowDown" || key === (rtl ? "ArrowLeft" : "ArrowRight");
  const back = key === "ArrowUp" || key === (rtl ? "ArrowRight" : "ArrowLeft");
  if (!onward && !back) return undefined;
  if (at === null) return onward ? 0 : last;
  return Math.min(last, Math.max(0, at + (onward ? 1 : -1)));
};

const Swatch = ({ color, line }: { color: string; line: boolean }) => (
  <span
    aria-hidden
    className={cn("shrink-0", line ? "h-0.5 w-3.5 rounded-full" : "size-2.5 rounded-sm")}
    style={{ background: color }}
  />
);

interface LegendProps {
  series: readonly ChartSeries[];
  line: boolean;
  only: string | null;
  onOnly: (key: string | null) => void;
}
const Legend = ({ series, line, only, onOnly }: LegendProps) => (
  <ul className="flex min-w-0 flex-1 flex-wrap gap-x-1">
    {series.map(({ key, name, color }, at) => (
      <li key={key} className="min-w-0">
        <button
          type="button"
          aria-pressed={only === key}
          onClick={() => onOnly(only === key ? null : key)}
          className="flex min-h-7 max-w-full items-center gap-2 rounded-md px-2 text-soft hover:bg-raised hover:text-ink aria-pressed:bg-raised aria-pressed:font-medium aria-pressed:text-ink pointer-coarse:min-h-10"
        >
          <Swatch line={line} color={colorAt(color, at)} />
          <span className="truncate">{name}</span>
        </button>
      </li>
    ))}
  </ul>
);

type Written = Pick<ChartProps, "labels" | "series"> & {
  label: string;
  guides: readonly ChartGuide[];
  write: (value: number | null | undefined) => string;
};
const Values = ({ label, labels, series, guides, write }: Written) => (
  <table aria-label={label} className="w-full tabular-nums">
    <thead>
      <tr className="border-b border-line text-soft">
        <td />
        {series.map(({ key, name }) => (
          <th key={key} scope="col" className="px-3 py-1.5 text-end font-medium">
            {name}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {labels.map((one, at) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: two may have the same name, and their place is what they are
        <tr key={at} className="border-b border-line last:border-0">
          <th scope="row" className="py-1.5 pe-3 text-start font-normal">
            <bdi>{one}</bdi>
          </th>
          {series.map(({ key, values }) => (
            <td key={key} className="px-3 py-1.5 text-end">
              <bdi>{write(values[at])}</bdi>
            </td>
          ))}
        </tr>
      ))}
    </tbody>
    {guides.length ? (
      <tfoot className="text-soft">
        {guides.map(({ name, value }) => (
          <tr key={name} className="border-t border-line">
            <th scope="row" className="py-1.5 pe-3 text-start font-normal">
              {name}
            </th>
            <td colSpan={series.length} className="px-3 py-1.5 text-end">
              {write(value)}
            </td>
          </tr>
        ))}
      </tfoot>
    ) : null}
  </table>
);

interface TipProps extends Written {
  at: number;
  line: boolean;
  style: CSSProperties;
  ref: Ref<HTMLDivElement>;
}
const Tip = ({ at, line, style, ref, labels, series, guides, write }: TipProps) => (
  <div
    ref={ref}
    data-tip
    className="absolute z-10 w-max max-w-[min(14rem,100%)] rounded-md border border-line bg-surface px-3 py-2 text-ink shadow-popup"
    style={style}
  >
    <p className="mb-1 truncate text-soft">
      <bdi>{labels[at]}</bdi>
    </p>
    <ul className="grid gap-0.5">
      {series.map(({ key, name, values, color }, index) => (
        <li key={key} className="flex items-center gap-2">
          <Swatch line={line} color={colorAt(color, index)} />
          <span className="font-semibold tabular-nums">
            <bdi>{write(values[at])}</bdi>
          </span>
          <span className="truncate text-soft">{name}</span>
        </li>
      ))}
      {guides.map(({ name, value }) => (
        <li key={name} className="flex items-center gap-2 text-soft">
          <span aria-hidden className="w-3.5 border-t-2 border-dashed border-soft" />
          <bdi className="tabular-nums">{write(value)}</bdi>
          <span className="truncate">{name}</span>
        </li>
      ))}
    </ul>
  </div>
);

/** A name under the plot stands in the middle of its place, and at the ends inside the plot. */
const footStyle = ({ text, at }: Text, width: number): [string, CSSProperties] => {
  const half = widthOf(text) / 2;
  if (at < half) return ["", { insetInlineStart: 0 }];
  if (at > width - half) return ["", { insetInlineEnd: 0 }];
  return ["-translate-x-1/2 rtl:translate-x-1/2", { insetInlineStart: at }];
};

const GAP = 4;
const clamp = (value: number, max: number) => Math.min(Math.max(0, value), Math.max(0, max));
/** Along one axis: on the side of the free stretch with more room if it fits there, else as near as it can. */
const placeAlong = ({ from, to }: TipRoom, size: number, length: number) => {
  const before = from - GAP;
  const after = length - to - GAP;
  const room = Math.max(before, after);
  if (size <= room) return after >= before ? to + GAP : from - GAP - size;
  return clamp((from + to) / 2 - size / 2, length - size);
};
/** Puts the tooltip beside the stretch it leaves free, and inside the plot. */
const placeTip = (
  room: TipRoom,
  size: { w: number; h: number },
  width: number,
  height: number,
): CSSProperties =>
  room.axis === "x"
    ? {
        insetInlineStart: placeAlong(room, size.w, width),
        top: 4,
        // Where neither side is wide enough, it gets narrower (its words are cut) rather than lie on the marks.
        maxWidth: `min(14rem, ${Math.max(0, Math.floor(Math.max(room.from - GAP, width - room.to - GAP)))}px)`,
      }
    : { insetInlineStart: clamp(8, width - size.w), top: placeAlong(room, size.h, height) };

interface PlotProps extends Written {
  line: boolean;
  keys: string;
  only: string | null;
  layout: (seen: Seen) => Layout;
}
const Plot = ({ line, keys, only, layout, ...written }: PlotProps) => {
  const { label, labels, series, write } = written;
  const [ref, width] = useWidth();
  const [pointed, setPointed] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  const tipRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const last = labels.length - 1;
  const at = pointed === null || last < 0 ? null : Math.min(pointed, last);
  // Without a list of what it depends on: its words, and so its size, may change on any draw.
  useLayoutEffect(() => {
    const tip = tipRef.current;
    if (!tip) return;
    const [w, h] = [tip.offsetWidth, tip.offsetHeight];
    setSize((now) => (now.w === w && now.h === h ? now : { w, h }));
  });
  const { height, side, foot, notes, indexAt, tip, marks } = layout({
    width,
    at,
    faint: (key) => only !== null && only !== key,
  });
  const point = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = isRtl(event.currentTarget) ? box.right - event.clientX : event.clientX - box.left;
    setPointed(Math.min(last, Math.max(0, indexAt(x, event.clientY - box.top))));
  };
  const onKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && at !== null) {
      // It only closes the tooltip, not what the chart is in.
      event.stopPropagation();
      setPointed(null);
      return;
    }
    const to = stepTo(event.key, at, last, isRtl(event.currentTarget));
    if (to === undefined || last < 0) return;
    event.preventDefault();
    setPointed(to);
    setSaid(
      `${labels[to]}: ${series.map(({ name, values }) => `${name} ${write(values[to])}`).join(", ")}`,
    );
  };
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 text-xs">
      <div aria-hidden className="grid max-w-36 text-soft tabular-nums">
        {side.map(({ key, text, at: top }) => (
          <span
            key={key}
            className="h-0 min-w-0 text-end leading-4 [grid-area:1/1]"
            style={{ transform: `translateY(${top - 8}px)` }}
          >
            <bdi className="block truncate">{text}</bdi>
          </span>
        ))}
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset is for a form */}
      <div
        ref={ref}
        role="group"
        aria-label={label}
        aria-description={keys}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: its arrow keys go through the values
        tabIndex={0}
        onKeyDown={onKey}
        onBlur={() => setPointed(null)}
        onPointerDown={point}
        onPointerMove={point}
        onPointerLeave={({ pointerType }) => {
          // After a finger it stays until something else is touched.
          if (pointerType === "mouse") setPointed(null);
        }}
        className="relative touch-pan-y rounded-md"
        style={{ height }}
      >
        {width ? (
          <div aria-hidden>
            <svg
              aria-hidden="true"
              width={width}
              height={height}
              className="absolute inset-0 overflow-visible transition-opacity group-aria-busy/chart:opacity-40 rtl:-scale-x-100"
            >
              {marks}
            </svg>
            {notes.map(({ key, text, x, y, place }) => (
              <span
                key={key}
                className={cn(
                  "pointer-events-none absolute whitespace-nowrap tabular-nums",
                  PLACES[place],
                )}
                style={{ insetInlineStart: x, top: y }}
              >
                <bdi>{text}</bdi>
              </span>
            ))}
            {at === null ? null : (
              <div className="pointer-events-none">
                <Tip
                  {...written}
                  ref={tipRef}
                  at={at}
                  line={line}
                  style={placeTip(tip(at), size, width, height)}
                />
              </div>
            )}
          </div>
        ) : null}
        <span role="status" className="sr-only">
          {said}
        </span>
      </div>
      <div aria-hidden className="relative col-start-2 mt-1.5 h-4 text-soft tabular-nums">
        {width
          ? foot.map((one) => {
              const [place, style] = footStyle(one, width);
              return (
                <span
                  key={one.key}
                  className={cn("absolute max-w-full truncate leading-4", place)}
                  style={style}
                >
                  <bdi>{one.text}</bdi>
                </span>
              );
            })
          : null}
      </div>
    </div>
  );
};

interface FrameProps extends ChartProps {
  /** Its marks are lines, and so are those in the legend. */
  line?: boolean;
  layout: (seen: Seen) => Layout;
}
/** What every chart has around its marks: legend, axes, tooltip, keys, and all of it as a table. */
export const ChartFrame = ({
  "aria-label": label,
  labels,
  series,
  guides = [],
  format = writeNumber,
  busy = false,
  words,
  className,
  line = false,
  layout,
}: FrameProps) => {
  const said = { ...LABELS, ...words };
  const [chosen, setChosen] = useState<string | null>(null);
  const [asTable, setAsTable] = useState(false);
  const only = series.some(({ key }) => key === chosen) ? chosen : null;
  const written: Written = {
    ...{ label, labels, series, guides },
    write: (value) => (value === null || value === undefined ? "–" : format(value)),
  };
  return (
    <div
      aria-busy={busy || undefined}
      className={cn("group/chart relative min-w-0 text-ink", className)}
    >
      <div className="mb-2 flex items-start justify-end gap-2">
        {series.length > 1 ? (
          <Legend series={series} line={line} only={only} onOnly={setChosen} />
        ) : (
          <p aria-hidden className="min-w-0 flex-1 truncate leading-7 text-soft">
            {series[0]?.name}
          </p>
        )}
        <IconButton
          label={said.table}
          pressed={asTable}
          onClick={() => setAsTable(!asTable)}
          className="size-7 text-soft"
        >
          <Table2 aria-hidden />
        </IconButton>
      </div>
      {asTable ? (
        // biome-ignore lint/a11y/useSemanticElements: a fieldset is for a form
        <div
          role="group"
          aria-label={label}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: what scrolls has to be reached with the keyboard
          tabIndex={0}
          className="overflow-x-auto rounded-md"
        >
          <Values {...written} />
        </div>
      ) : (
        <>
          <Plot {...written} line={line} keys={said.keys} only={only} layout={layout} />
          <div className="sr-only">
            <Values {...written} />
          </div>
        </>
      )}
    </div>
  );
};
