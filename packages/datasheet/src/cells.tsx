"use client";
import { cn } from "@lisa-ui/react/cn";
import { typedNumber } from "@lisa-ui/utils/numbers";
import { CircleAlert } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useRef, useState } from "react";
import { SheetCell } from "./datasheet.tsx";
import { CELL } from "./internal/typing.ts";

/** As high as a text in the cell beside it. */
const INPUT =
  "block h-[calc(1lh+4*var(--spacing))] w-full bg-transparent px-2.5 outline-none hover:bg-primary/6 focus:bg-surface placeholder:text-soft pointer-coarse:h-10";
/** A ring on the lines around the cell, over those of its neighbours. */
const FRAME =
  "border-e-[color:var(--cell-ring,var(--line))] border-b-[color:var(--cell-ring,var(--line))] shadow-[-1px_-1px_0_var(--cell-ring,transparent)] rtl:shadow-[1px_-1px_0_var(--cell-ring,transparent)] after:pointer-events-none after:absolute after:inset-0 after:border after:border-[color:var(--cell-ring,transparent)] data-invalid:[--cell-ring:var(--danger)] has-[[data-sheet-cell]:focus]:[--cell-ring:var(--primary)]!";

interface CellBase
  extends Omit<ComponentProps<"input">, "value" | "onChange" | "type" | "children"> {
  /** The `id` of its column. */
  column: string;
  /** Which value of which row it is, such as "Quantity of Oak worktop". */
  "aria-label": string;
  /** What is wrong with it. */
  error?: string | undefined;
  /** Can't change now: its text is only read. */
  locked?: boolean;
  /** Names the arrow in the main cell. */
  toggleLabel?: string | undefined;
}
interface FrameProps {
  column: string;
  toggleLabel: string | undefined;
  invalid: boolean;
  error: string | undefined;
  errorId: string;
  children: ReactNode;
}
const Frame = ({ column, toggleLabel, invalid, error, errorId, children }: FrameProps) => (
  <SheetCell
    column={column}
    flush
    data-invalid={invalid || undefined}
    className={FRAME}
    {...(toggleLabel ? { toggleLabel } : {})}
  >
    <span className="flex items-center">
      {invalid ? (
        <CircleAlert aria-hidden className="ms-2 -me-1 size-3.5 shrink-0 text-danger" />
      ) : null}
      <span className="min-w-0 flex-1">{children}</span>
    </span>
    {error ? (
      <span id={errorId} className="sr-only">
        {error}
      </span>
    ) : null}
  </SheetCell>
);

export interface TextCellProps extends CellBase {
  value: string;
  onValueChange: (value: string) => void;
}
export const TextCell = ({
  column,
  value,
  onValueChange,
  error,
  locked = false,
  toggleLabel,
  className,
  ...props
}: TextCellProps) => {
  const errorId = useId();
  if (locked)
    return (
      <SheetCell column={column} {...(toggleLabel ? { toggleLabel } : {})}>
        <bdi>{value}</bdi>
      </SheetCell>
    );
  return (
    <Frame {...{ column, toggleLabel, error, errorId }} invalid={Boolean(error)}>
      <input
        dir="auto"
        autoComplete="off"
        title={error ?? value}
        {...props}
        type="text"
        data-sheet-cell={column}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? errorId : undefined}
        value={value}
        onChange={({ target }) => onValueChange(target.value)}
        className={cn(INPUT, "truncate", className)}
      />
    </Frame>
  );
};

export interface NumberCellProps extends CellBase {
  value: number | null;
  onValueChange: (value: number | null) => void;
  /** How it reads while nobody types, such as "1,200.00". */
  format?: (value: number) => string;
  /** What a text comes to, null while it is none: an app can take sums such as "=3*12". */
  parse?: (text: string) => number | null;
}
const usual = (text: string) => typedNumber(text.trim())?.value ?? null;
/** Keeps what is being typed apart from what it stands for. Escape brings back what was there. */
export const NumberCell = ({
  column,
  value,
  onValueChange,
  format = String,
  parse = usual,
  error,
  locked = false,
  toggleLabel,
  className,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: NumberCellProps) => {
  const errorId = useId();
  const [typed, setTyped] = useState<string | null>(null);
  const before = useRef<number | null>(null);
  const shown = value === null ? "" : format(value);
  if (locked) return <SheetCell column={column}>{shown}</SheetCell>;
  const wrong = typed !== null && typed.trim() !== "" && parse(typed) === null;
  return (
    <Frame {...{ column, toggleLabel, error, errorId }} invalid={wrong || Boolean(error)}>
      <input
        inputMode="decimal"
        autoComplete="off"
        title={error}
        {...props}
        type="text"
        data-sheet-cell={column}
        aria-invalid={wrong || Boolean(error) || undefined}
        aria-describedby={error ? errorId : undefined}
        value={typed ?? shown}
        onFocus={(event) => {
          onFocus?.(event);
          before.current = value;
          event.target.select();
        }}
        onChange={({ target }) => {
          setTyped(target.value);
          const next = target.value.trim() ? parse(target.value) : null;
          if (next !== null || !target.value.trim()) onValueChange(next);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key !== "Escape" || typed === null || event.defaultPrevented) return;
          // The next one leaves the cell.
          event.preventDefault();
          event.stopPropagation();
          if (value !== before.current) onValueChange(before.current);
          setTyped(null);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setTyped(null);
        }}
        className={cn(INPUT, "text-end tabular-nums", className)}
      />
    </Frame>
  );
};

/** Puts the keyboard in a cell, such as the first of a row the app has just added. */
export const focusCell = (sheet: HTMLElement | null, rowId: string, column: string) =>
  sheet
    ?.querySelector<HTMLInputElement>(
      `tr[data-row-id="${CSS.escape(rowId)}"] ${CELL}[data-sheet-cell="${CSS.escape(column)}"]`,
    )
    ?.focus();
