"use client";
import { cn } from "@lisa-ui/react/cn";
import { ChevronDown } from "lucide-react";
import {
  type ClipboardEvent,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  use,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  clampWidth,
  type PlacedColumn,
  placeColumns,
  type SheetColumn,
  type SheetWidths,
} from "./internal/columns.ts";
import {
  Columns,
  RowContext,
  type RowOption,
  type RowState,
  Tools,
  useColumn,
  useColumnCount,
} from "./internal/context.ts";
import { INDENT } from "./internal/drop.ts";
import { useHatch } from "./internal/hatch.ts";
import { keepOneStop, onSheetKey } from "./internal/keys.ts";
import { LINE } from "./internal/line.ts";
import { useMergedRefs } from "./internal/refs.ts";
import {
  type Drag,
  ROW_LABELS,
  type RowTools,
  type RowToolsOptions,
  useRowTools,
} from "./internal/row-tools.ts";
import { CELL, onChoiceKey, type PastedCell, placePasted } from "./internal/typing.ts";

export type { PastedCell, RowOption, SheetColumn, SheetWidths };

const placeOf = ({ pinned, offset }: PlacedColumn): CSSProperties => {
  if (!pinned) return {};
  return pinned === "start" ? { insetInlineStart: offset } : { insetInlineEnd: offset };
};
/** The line beside what is pinned at the end, over whatever scrolls under it. */
const EDGE = "shadow-[-1px_0_0_var(--line)] rtl:shadow-[1px_0_0_var(--line)]";
const HEAD = "h-9 border-b border-line px-2.5 not-last:border-e";
const headClass = ({ pinned, numeric, centered }: PlacedColumn) =>
  cn(
    HEAD,
    numeric && "text-end",
    centered && "text-center",
    pinned && "sticky z-20",
    pinned === "end" && EDGE,
  );

const LABELS = {
  resize: "Shift and an arrow change the width, Enter gives back the usual one",
  width: (column: string, width: number) => `${column}: ${width} pixels wide`,
  usual: (column: string) => `${column}: the usual width`,
  pasted: (cells: number) => (cells === 1 ? "1 cell pasted" : `${cells} cells pasted`),
  ...ROW_LABELS,
};
export type DataSheetLabels = typeof LABELS;

interface ResizerProps {
  column: PlacedColumn;
  last: boolean;
  onResize: (width: number | null) => void;
}
/** For the mouse and fingers; the keyboard changes it on the header itself. */
const Resizer = ({ column, last, onResize }: ResizerProps) => {
  const from = useRef<{ x: number; width: number; way: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const stop = () => {
    from.current = null;
    setBusy(false);
  };
  const start = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    const head = event.currentTarget.parentElement;
    if (!head) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    from.current = {
      x: event.clientX,
      width: head.getBoundingClientRect().width,
      way: getComputedStyle(head).direction === "rtl" ? -1 : 1,
    };
    setBusy(true);
  };
  return (
    <span
      aria-hidden
      data-sheet-resizer={column.id}
      onPointerDown={start}
      onPointerMove={({ clientX }) => {
        const at = from.current;
        if (at) onResize(at.width + (clientX - at.x) * at.way);
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onDoubleClick={() => onResize(null)}
      className={cn(
        "absolute inset-y-0 -end-1 z-10 w-2 cursor-col-resize touch-none hover:bg-primary/40",
        // Past the last one it would make the table scroll by a hair.
        last && "end-0",
        busy && "bg-primary/60",
      )}
    />
  );
};

/** Ticks every row, for the header over the handles. */
const SelectAll = ({ tools }: { tools: RowTools }) => (
  <span className="flex justify-end">
    <input
      type="checkbox"
      aria-label={tools.words.selectAll}
      checked={tools.all}
      ref={(box) => {
        if (box) box.indeterminate = !tools.all && tools.selected.size > 0;
      }}
      onChange={({ target }) => tools.selectAll(target.checked)}
      className="size-4"
    />
  </span>
);

/** The line where the rows would go, and what is being moved beside the pointer. */
const Dragged = ({ drag, chip }: { drag: Drag; chip: RowTools["chip"] }) => (
  <div aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-clip">
    {drag.landing ? (
      <div
        data-sheet-drop=""
        className="absolute end-0 -mt-[1.5px] h-0.5 rounded-full bg-primary before:absolute before:-start-1 before:-top-[3px] before:size-2 before:rounded-full before:border-2 before:border-primary before:bg-surface"
        style={{ top: drag.landing.top, insetInlineStart: drag.landing.start }}
      />
    ) : null}
    <div ref={chip} className="absolute top-0 left-0">
      <span className="absolute start-3 top-3 block w-max max-w-64 truncate rounded-md border border-line bg-surface px-2 py-1 text-ink shadow-popup">
        {drag.what}
      </span>
    </div>
  </div>
);

export interface DataSheetProps
  extends Omit<ComponentProps<"table">, "className">,
    RowToolsOptions {
  /** What is in it. */
  "aria-label": string;
  columns: readonly SheetColumn[];
  /** By column, those that somebody changed. */
  widths?: SheetWidths;
  /** Lets people change them. A column that is missing has its usual width. */
  onWidthsChange?: ((widths: SheetWidths) => void) | undefined;
  /** By column: what everything comes to. Stays in place under the header. */
  totals?: Readonly<Record<string, ReactNode>>;
  /** Cells copied from a spreadsheet, each with where it goes. Those that are locked are left out. */
  onPasteCells?: ((cells: PastedCell[]) => void) | undefined;
  /** Enter in the last row, which is where the app may add one. */
  onEnterAtEnd?: ((rowId: string) => void) | undefined;
  /** ⌘Z or Ctrl Z, unless what was just typed in a cell can be taken back there. */
  onUndo?: (() => void) | undefined;
  onRedo?: (() => void) | undefined;
  labels?: Partial<DataSheetLabels>;
  /** Of what scrolls, such as how high it may get. */
  className?: string;
}
/**
 * Things made of parts, to work in. The app gives the rows that are open, one after the other; how
 * deep each is tells its `level`.
 */
export const DataSheet = ({
  columns,
  widths = {},
  onWidthsChange,
  totals,
  onPasteCells,
  onEnterAtEnd,
  onUndo,
  onRedo,
  rows,
  onMove,
  canMove,
  selected,
  onSelectedChange,
  onRemove,
  canRemove,
  labels,
  className,
  children,
  ref,
  ...props
}: DataSheetProps) => {
  const words = { ...LABELS, ...labels };
  const table = useRef<HTMLTableElement>(null);
  const [said, setSaid] = useState("");
  const merged = useMergedRefs(table, ref);
  const placed = useMemo(() => placeColumns(columns, widths), [columns, widths]);
  const byId = useMemo(() => new Map(placed.columns.map((one) => [one.id, one])), [placed]);
  // Rows come and go with every change, and one of them always has to be there for Tab.
  useLayoutEffect(() => {
    if (table.current) keepOneStop(table.current);
  });
  useHatch(table);
  const tools = useRowTools(
    table,
    { rows, onMove, canMove, selected, onSelectedChange, onRemove, canRemove },
    words,
    setSaid,
  );
  const resize = (id: string, width: number | null) => {
    const { [id]: _, ...others } = widths;
    onWidthsChange?.(width === null ? others : { ...others, [id]: clampWidth(width) });
  };
  const resizeByKey = (id: string, by: number | null) => {
    const column = byId.get(id);
    const head = table.current?.querySelector(`[data-sheet-column="${CSS.escape(id)}"]`);
    if (!column || !head || !onWidthsChange) return;
    const width = by === null ? null : clampWidth(head.getBoundingClientRect().width + by);
    resize(id, width);
    setSaid(width === null ? words.usual(column.name) : words.width(column.name, width));
  };
  /** Something was typed since the keyboard came into this cell: the browser takes that back. */
  const typing = useRef(false);
  const undoKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key.toLowerCase() !== "z" || !(event.metaKey || event.ctrlKey) || event.altKey)
      return;
    const run = event.shiftKey ? onRedo : onUndo;
    if (!run || typing.current) return;
    event.preventDefault();
    run();
  };
  const paste = (event: ClipboardEvent<HTMLElement>) => {
    const at = event.target;
    if (!onPasteCells || !(at instanceof HTMLElement) || !at.matches(CELL)) return;
    const typed = columns.filter((column) => column.typed).map((column) => column.id);
    const text = event.clipboardData.getData("text/plain");
    const cells = placePasted(event.currentTarget, at, typed, text);
    if (!cells) return;
    event.preventDefault();
    // Out and in again, so that a cell half typed in shows what was pasted.
    at.blur();
    if (cells.length) onPasteCells(cells);
    at.focus();
    setSaid(words.pasted(cells.length));
  };
  return (
    <Columns value={byId}>
      <Tools value={tools}>
        <div className="@container/sheet relative">
          <div
            className={cn("overflow-auto overscroll-x-contain", INDENT, className)}
            // What the keyboard reaches doesn't stay behind the pinned ones.
            style={{ scrollPaddingInline: `${placed.start}px ${placed.end}px` }}
          >
            <table
              // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: with rows to open it is a treegrid
              role="treegrid"
              aria-multiselectable={tools.selects || undefined}
              data-sheet-moves={tools.moves || undefined}
              data-sheet-removes={tools.removes || undefined}
              {...props}
              ref={merged}
              onKeyDown={(event) => {
                props.onKeyDown?.(event);
                if (event.defaultPrevented) return;
                undoKey(event);
                tools.onKey(event);
                if (event.defaultPrevented) return;
                onSheetKey(event, resizeByKey, onEnterAtEnd);
              }}
              // Before the control itself, whose own arrows would open or change it.
              onKeyDownCapture={(event) => {
                props.onKeyDownCapture?.(event);
                onChoiceKey(event);
              }}
              onFocus={(event) => {
                props.onFocus?.(event);
                const row = (event.target as HTMLElement).closest<HTMLElement>(
                  "tr[data-sheet-row]",
                );
                if (row) keepOneStop(event.currentTarget, row);
                typing.current = false;
              }}
              onInput={(event) => {
                props.onInput?.(event);
                typing.current = true;
              }}
              onPaste={(event) => {
                props.onPaste?.(event);
                if (!event.defaultPrevented) paste(event);
              }}
              className="w-full table-fixed border-separate border-spacing-0 text-start"
              style={{ minWidth: placed.total }}
            >
              <colgroup>
                {placed.columns.map(({ id, main, sized, size }) => (
                  <col key={id} style={main && !sized ? {} : { width: size }} />
                ))}
              </colgroup>
              <thead className="sticky top-0 z-10">
                <tr>
                  {placed.columns.map((column, at) => {
                    const resizable = Boolean(onWidthsChange) && !column.fixed;
                    return (
                      <th
                        key={column.id}
                        scope="col"
                        {...(resizable
                          ? {
                              "data-sheet-column": column.id,
                              tabIndex: -1,
                              "aria-description": words.resize,
                              "aria-keyshortcuts": "Shift+ArrowLeft Shift+ArrowRight Enter",
                            }
                          : {})}
                        className={cn(
                          headClass(column),
                          "bg-raised text-start font-medium text-soft",
                          column.numeric && "text-end",
                          column.centered && "text-center",
                          !column.pinned && "relative",
                          "first:rounded-ss-(--corner-top,0px) last:rounded-se-(--corner-top,0px) outline-none focus-visible:bg-[color-mix(in_oklab,var(--primary)_12%,var(--raised))] focus-visible:text-ink focus-visible:inset-ring-1 focus-visible:inset-ring-primary",
                        )}
                        style={placeOf(column)}
                      >
                        <span className={column.hiddenName ? "sr-only" : "block truncate"}>
                          {column.name}
                        </span>
                        {column.handle && tools.selects ? <SelectAll tools={tools} /> : null}
                        {resizable ? (
                          <Resizer
                            column={column}
                            last={at === placed.columns.length - 1}
                            onResize={(width) => resize(column.id, width)}
                          />
                        ) : null}
                      </th>
                    );
                  })}
                </tr>
                {totals ? (
                  <tr>
                    {placed.columns.map((column) => (
                      <td
                        key={column.id}
                        className={cn(
                          headClass(column),
                          "truncate bg-surface font-semibold tabular-nums",
                        )}
                        style={placeOf(column)}
                      >
                        {totals[column.id]}
                      </td>
                    ))}
                  </tr>
                ) : null}
              </thead>
              <tbody>{children}</tbody>
            </table>
          </div>
          {tools.drag ? <Dragged drag={tools.drag} chip={tools.chip} /> : null}
          <span role="status" className="sr-only">
            {said}
          </span>
        </div>
      </Tools>
    </Columns>
  );
};

/** What belongs together has the same line at its start: a section by its depth, or a category. */
export type SheetEdge = 1 | 2 | 3 | "green" | "orange" | "blue" | "pink";
const EDGES: Record<SheetEdge, string> = {
  1: "var(--primary)",
  2: "color-mix(in oklab, var(--primary) 60%, var(--surface))",
  3: "color-mix(in oklab, var(--primary) 32%, var(--surface))",
  green: "var(--accent-green)",
  orange: "var(--accent-orange)",
  blue: "var(--accent-blue)",
  pink: "var(--accent-pink)",
};
const edgeStyle = (edge: string) => ({ borderInlineStart: `3px solid ${edge}` });
// Under the header that stays in place when the keyboard moves up.
const ROW =
  "scroll-mt-20 outline-none focus-visible:bg-[color-mix(in_oklab,var(--primary)_12%,var(--surface))]";

interface RowBase extends Omit<ComponentProps<"tr">, "onToggle"> {
  /** Names it where cells are pasted or Enter ends. */
  rowId?: string | undefined;
  /** How deep it is: 0 at the top. */
  level?: number;
  /** For a row with rows in it: whether they show. */
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  edge?: SheetEdge | undefined;
  /** Enter on the row. Without it, a row with rows in it opens or closes, and another goes into its first cell. */
  onEnter?: (() => void) | undefined;
  /** Alt Enter on the row: opens or closes its details. */
  onDetails?: (() => void) | undefined;
}
const useRow = ({
  rowId,
  level = 0,
  open,
  onOpenChange,
  edge,
  onEnter,
  onDetails,
  onKeyDown,
}: RowBase) => {
  const toggle = () => onOpenChange?.(!open);
  const act = onEnter ?? (onOpenChange ? toggle : undefined);
  return {
    toggle,
    line: edge ? EDGES[edge] : "transparent",
    row: {
      "data-sheet-row": "",
      "data-row-id": rowId,
      tabIndex: -1,
      "aria-level": level + 1,
      "aria-expanded": open,
      "data-sheet-detailed": onDetails ? "" : undefined,
      onKeyDown: (event) => {
        onKeyDown?.(event);
        if (event.key !== "Enter" || event.target !== event.currentTarget) return;
        const run = event.altKey ? onDetails : act;
        if (!run) return;
        event.preventDefault();
        run();
      },
    } satisfies ComponentProps<"tr"> & Record<`data-${string}`, string | undefined>,
  };
};

export interface SheetRowProps extends RowBase {
  /** Names what is in it, such as a section. */
  heading?: boolean;
  /** Goes by `selected` of the sheet otherwise. */
  selected?: boolean;
  /** For one of several to choose from: a radio button before its name. */
  option?: RowOption | undefined;
}
/** Selected, on the move, or what the rows on the move would be in. */
const lookOf = (tools: RowTools | null, id: string | undefined, given: boolean | undefined) => {
  if (!tools || !id) return { on: Boolean(given), moving: false, into: false };
  return {
    on: given ?? tools.selected.has(id),
    moving: tools.drag?.moving.has(id) ?? false,
    into: tools.drag?.landing?.into === id,
  };
};
export const SheetRow = ({ heading = false, selected, option, ...all }: SheetRowProps) => {
  const { level = 0, open, className, rowId, ...others } = all;
  const { onOpenChange: _, edge: __, onEnter: ___, onDetails: ____, ...props } = others;
  const { row, toggle, line } = useRow(all);
  const tools = use(Tools);
  const { on, moving, into } = lookOf(tools, rowId, selected);
  const state: RowState = { id: rowId, option, level, heading, open, toggle, edge: line };
  return (
    <RowContext value={state}>
      <tr
        {...props}
        {...row}
        data-heading={heading || undefined}
        aria-selected={on || (tools?.selects ? false : undefined)}
        className={cn(
          "group/row",
          heading ? "bg-raised" : "bg-surface",
          on && "bg-[color-mix(in_oklab,var(--primary)_9%,var(--surface))]",
          into && "bg-[color-mix(in_oklab,var(--primary)_16%,var(--surface))]",
          moving && "[&>td>*]:opacity-40",
          ROW,
          className,
        )}
      />
    </RowContext>
  );
};

export interface SheetDetailsProps {
  /** Names it, such as "Details of Mixer tap". */
  "aria-label": string;
  edge?: SheetEdge | undefined;
  children: ReactNode;
}
/**
 * What a row has no columns for, right after it. As wide as what is in sight, and Escape goes back to
 * the row.
 */
export const SheetDetails = ({ edge, children, ...props }: SheetDetailsProps) => {
  const span = useColumnCount();
  return (
    <tr
      data-sheet-details=""
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        const row = event.currentTarget.previousElementSibling;
        if (!(row instanceof HTMLElement)) return;
        event.preventDefault();
        event.stopPropagation();
        row.focus();
      }}
    >
      <td
        colSpan={span}
        className="border-b border-line bg-canvas p-0"
        style={edgeStyle(edge ? EDGES[edge] : "transparent")}
      >
        <section {...props} className="@container sticky start-0 w-[calc(100cqw-3px)]">
          {children}
        </section>
      </td>
    </tr>
  );
};

const Toggle = ({
  label,
  open,
  onToggle,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    // The row says whether it is open, and its own keys open it: no stop of its own for Tab.
    tabIndex={-1}
    data-sheet-toggle=""
    aria-label={label}
    onClick={onToggle}
    className="grid size-7 shrink-0 place-items-center rounded-md text-soft hover:text-ink pointer-coarse:size-10"
  >
    <ChevronDown aria-hidden className={cn("size-4", !open && "-rotate-90 rtl:rotate-90")} />
  </button>
);

/** Which one of several is taken. Its own arrows go on to the next one. */
const OptionRadio = ({ chosen, onChoose, group, ...props }: RowOption) => (
  <input
    {...props}
    type="radio"
    name={group}
    checked={chosen}
    disabled={!onChoose}
    onChange={onChoose}
    className="size-4"
  />
);

/** What stands before the name: whether it is taken, and whether it is open. */
const Before = ({ row, toggleLabel }: { row: RowState; toggleLabel: string }) => (
  <>
    {row.option ? (
      <span className={cn(LINE, "flex w-7 shrink-0 items-center justify-center")}>
        <OptionRadio {...row.option} />
      </span>
    ) : null}
    {row.open === undefined ? null : (
      <span className={cn(LINE, "flex items-center")}>
        <Toggle label={toggleLabel} open={row.open} onToggle={row.toggle} />
      </span>
    )}
  </>
);

/**
 * A pinned cell lies over the ring of the one after it, so its own line stands in for that side, and
 * reaches over the line above to close the corner.
 */
const NEXT_TO_RING = [
  "border-e-(--beside,var(--line)) before:pointer-events-none before:absolute before:-end-px before:-top-px before:bottom-0 before:w-px before:bg-(--beside,transparent)",
  "has-[+[data-invalid]]:[--beside:var(--danger)] has-[+td_[data-sheet-cell]:focus]:[--beside:var(--primary)]! has-[+td_[data-popup-open]]:[--beside:var(--primary)]!",
].join(" ");
const pinnedClass = (pinned: PlacedColumn["pinned"]) =>
  pinned &&
  cn(
    "sticky z-2 bg-inherit has-[[data-sheet-cell]:focus]:z-3",
    pinned === "start" ? NEXT_TO_RING : EDGE,
  );

export interface SheetCellProps extends ComponentProps<"td"> {
  /** The `id` of its column. One that isn't shown now leaves the cell out. */
  column: string;
  /** Names the arrow in the main cell. */
  toggleLabel?: string;
  /** Without room around what is in it, for something that fills the cell. */
  flush?: boolean;
}
export const SheetCell = ({
  column: id,
  toggleLabel = "Show what is in it",
  flush = false,
  className,
  style,
  children,
  ...props
}: SheetCellProps) => {
  const column = useColumn(id);
  const row = use(RowContext);
  const columns = use(Columns);
  if (!column || !row) return null;
  const first = columns?.keys().next().value === id;
  const { main, numeric, pinned } = column;
  return (
    <td
      {...props}
      data-sheet-main={main ? "" : undefined}
      className={cn(
        "relative overflow-hidden border-b border-line p-0 align-top not-last:border-e",
        row.heading && !pinned && "border-e-transparent",
        row.heading && main && "font-semibold",
        numeric && "text-end tabular-nums",
        className,
        // After the ring of the cell, which would put it under its neighbours.
        pinnedClass(pinned),
      )}
      style={{ ...placeOf(column), ...(first ? edgeStyle(row.edge) : {}), ...style }}
    >
      {main ? (
        <span
          className="flex min-w-0 items-start"
          style={{ paddingInlineStart: `calc(6px + ${row.level} * var(--indent))` }}
        >
          <Before row={row} toggleLabel={toggleLabel} />
          <span
            className={cn(
              "block min-w-0 flex-1",
              !flush && "px-2.5 py-2",
              (row.open !== undefined || row.option) && "-ms-1.5",
            )}
          >
            {children}
          </span>
        </span>
      ) : (
        <span className={cn("block", !flush && "truncate px-2.5 py-2")}>{children}</span>
      )}
    </td>
  );
};

export interface SheetGroupRowProps extends Omit<RowBase, "title" | "children"> {
  title: ReactNode;
  /** Its next step. */
  actions?: ReactNode;
  /** What it comes to, at the end. */
  amount?: ReactNode;
}
/** A row over the whole width, such as a supplier with what comes from there. Stays in sight. */
export const SheetGroupRow = ({ title, actions, amount, ...all }: SheetGroupRowProps) => {
  const { level: _, open: __, onOpenChange: ___, edge: ____, onEnter: _____, ...others } = all;
  const { className, rowId: ______, onDetails: _______, ...rest } = others;
  const { row, line } = useRow({ edge: 1, ...all });
  const span = useColumnCount();
  return (
    <tr {...rest} {...row} className={cn("bg-raised", ROW, className)}>
      <td colSpan={span} className="border-b border-line p-0" style={edgeStyle(line)}>
        <div className="sticky start-0 flex w-[calc(100cqw-3px)] items-start gap-4 px-3 py-1.5">
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
            <span className="min-w-0 flex-1 basis-60 font-semibold">{title}</span>
            {actions}
          </span>
          <span className="flex min-h-7 items-center font-semibold tabular-nums">{amount}</span>
        </div>
      </td>
    </tr>
  );
};
