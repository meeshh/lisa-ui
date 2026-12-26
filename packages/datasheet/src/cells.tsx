"use client";
import { cn } from "@lisa-ui/react/cn";
import { Select, type SelectOption } from "@lisa-ui/react/select";
import { type ReactNode, useId, useRef, useState } from "react";
import { SheetCell } from "./datasheet.tsx";
import { CUE } from "./internal/cue.ts";
import { currencyLook } from "./internal/format.ts";
import { CellFrame, ReadCell, Slot } from "./internal/frame.tsx";
import { LINE } from "./internal/line.ts";
import { type CellBase, type NumberBase, NumberField } from "./internal/number-field.tsx";
import { useMergedRefs } from "./internal/refs.ts";
import { CELL } from "./internal/typing.ts";

export interface TextCellProps extends CellBase {
  value: string;
  onValueChange?: ((value: string) => void) | undefined;
}
/** Words. */
export const TextCell = ({
  column,
  value,
  onValueChange,
  error,
  locked = false,
  toggleLabel,
  start,
  end,
  className,
  ref,
  onFocus,
  onBlur,
  ...props
}: TextCellProps) => {
  const errorId = useId();
  const own = useRef<HTMLInputElement>(null);
  const merged = useMergedRefs(own, ref);
  const [inside, setInside] = useState(false);
  const places = {
    ...{ column, toggleLabel },
    start: start ? <Slot>{start}</Slot> : null,
    end: end ? <Slot>{end}</Slot> : null,
  };
  if (locked || !onValueChange)
    return (
      <ReadCell {...places} quiet={locked} className={className}>
        <bdi>{value}</bdi>
      </ReadCell>
    );
  return (
    <CellFrame {...places} {...{ error, errorId }} messageAt={inside ? own : undefined}>
      <input
        dir="auto"
        autoComplete="off"
        title={value}
        {...props}
        ref={merged}
        type="text"
        data-sheet-cell={column}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? errorId : undefined}
        value={value}
        onChange={({ target }) => onValueChange(target.value)}
        onFocus={(event) => {
          onFocus?.(event);
          setInside(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setInside(false);
        }}
        className={cn(
          "w-full min-w-0 flex-1 truncate bg-transparent outline-none placeholder:text-soft",
          className,
        )}
      />
    </CellFrame>
  );
};

export interface NumberCellProps extends NumberBase {
  /** As many at least, so that they line up. */
  decimals?: number;
  /** Only whole numbers: no point or comma. */
  whole?: boolean;
  /** Stands after it, such as "kg". */
  unit?: string | undefined;
}
/** How many or how much. */
export const NumberCell = ({ unit, decimals = 0, ...props }: NumberCellProps) => (
  <NumberField
    {...props}
    decimals={decimals}
    sign={unit ? { text: unit, first: false } : undefined}
  />
);

export interface CurrencyCellProps extends NumberBase {
  /** Such as "USD". It says how many decimals there are, too. */
  currency: string;
}
/** Money: its sign stands at the edge, so that signs and numbers line up from row to row. */
export const CurrencyCell = ({ currency, ...props }: CurrencyCellProps) => {
  const { sign, first, decimals } = currencyLook(currency, props.locale);
  return <NumberField {...props} decimals={decimals} sign={{ text: sign, first }} />;
};

export interface PercentCellProps extends NumberBase {
  decimals?: number;
}
/** A share: 20 is 20%. */
export const PercentCell = ({ decimals = 0, ...props }: PercentCellProps) => (
  <NumberField {...props} decimals={decimals} sign={{ text: "%", first: false }} />
);

export interface ChoiceCellProps
  extends Pick<CellBase, "column" | "aria-label" | "locked" | "start"> {
  options: readonly SelectOption[];
  value: string;
  onValueChange?: ((value: string) => void) | undefined;
  placeholder?: string;
}
/** One of a few. Enter, Space or a click opens them, and the arrows go on to the next cell. */
export const ChoiceCell = ({
  column,
  options,
  value,
  onValueChange,
  locked = false,
  start,
  placeholder = "Choose",
  ...props
}: ChoiceCellProps) => {
  const icon = start ? <Slot>{start}</Slot> : null;
  if (locked || !onValueChange)
    return (
      <ReadCell column={column} start={icon} quiet={locked}>
        <bdi>{options.find((option) => option.value === value)?.label}</bdi>
      </ReadCell>
    );
  return (
    <CellFrame column={column} start={icon}>
      <Select
        {...props}
        {...{ options, value, onValueChange, placeholder }}
        {...{ "data-sheet-cell": column }}
        bare
        className={cn("min-w-0 flex-1 cursor-pointer self-stretch outline-none", CUE)}
      />
    </CellFrame>
  );
};

export interface CheckCellProps extends Pick<CellBase, "column" | "aria-label" | "locked"> {
  checked: boolean;
  onCheckedChange?: ((checked: boolean) => void) | undefined;
}
/** Yes or no. Space changes it, and so does a click anywhere in the cell. */
export const CheckCell = ({
  column,
  checked,
  onCheckedChange,
  locked = false,
  ...props
}: CheckCellProps) => (
  <CellFrame column={column} locked={locked}>
    <span
      className={cn(
        "flex flex-1 items-center justify-center self-stretch",
        !locked && onCheckedChange && "cursor-pointer",
      )}
    >
      <input
        {...props}
        type="checkbox"
        data-sheet-cell={column}
        checked={checked}
        disabled={locked || !onCheckedChange}
        onChange={({ target }) => onCheckedChange?.(target.checked)}
        className="size-4 outline-none!"
      />
    </span>
  </CellFrame>
);

export interface ActionsCellProps {
  column: string;
  /** One or two buttons that are only an icon, such as one that opens a `Menu`. */
  children: ReactNode;
}
export const ActionsCell = ({ column, children }: ActionsCellProps) => (
  <SheetCell column={column} flush>
    <span
      className={cn(LINE, "flex items-center justify-center [&_:focus-visible]:-outline-offset-2")}
    >
      {children}
    </span>
  </SheetCell>
);

/** Puts the keyboard in a cell, such as the first of a row the app has just added. */
export const focusCell = (sheet: HTMLElement | null, rowId: string, column: string) =>
  sheet
    ?.querySelector<HTMLElement>(
      `tr[data-row-id="${CSS.escape(rowId)}"] ${CELL}[data-sheet-cell="${CSS.escape(column)}"]`,
    )
    ?.focus();
