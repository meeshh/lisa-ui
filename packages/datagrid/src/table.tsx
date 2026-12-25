"use client";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@lisa-ui/react/cn";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

/** The room between columns, more on a wide page and at both edges. */
const PAD = "px-1.5 first:ps-5 last:pe-3 @2xl:px-3 @2xl:first:ps-6 @2xl:last:pe-6";

interface Column {
  /** Says what the row is and takes the room there is. The others are as wide as what is in them. */
  main?: boolean;
  /** Numbers line up at the end. */
  numeric?: boolean;
  /** Left out where the page is narrow. */
  wide?: boolean;
}
const columnClass = ({ main, numeric, wide }: Column) =>
  cn(
    PAD,
    main ? "w-full min-w-28 @2xl:min-w-40" : "w-0",
    numeric && "text-end whitespace-nowrap tabular-nums",
    wide && "hidden @3xl:table-cell",
  );

export interface DataTableProps extends ComponentProps<"table"> {
  /** What it is a list of. */
  "aria-label": string;
}
/** A list of records, one in each row. What is in it, and in which order, is the app's. */
export const DataTable = ({ className, ...props }: DataTableProps) => (
  <div className="overflow-x-auto">
    <table className={cn("w-full border-collapse text-start", className)} {...props} />
  </div>
);
export const TableHead = ({ children }: { children: ReactNode }) => (
  <thead>
    <tr>{children}</tr>
  </thead>
);
export const TableBody = (props: ComponentProps<"tbody">) => <tbody {...props} />;

export type SortDirection = "asc" | "desc";
export interface HeaderCellProps extends Omit<ComponentProps<"th">, "onClick">, Column {
  /** How the rows are sorted by this column now. */
  sort?: SortDirection | false;
  /** Makes its name a button. The app decides which direction comes next. */
  onSort?: (() => void) | undefined;
}
const ARROWS = { asc: ArrowUp, desc: ArrowDown };
const HEAD =
  "h-10 border-b border-line bg-raised/60 text-start font-medium whitespace-nowrap text-soft";
export const HeaderCell = ({
  main = false,
  numeric = false,
  wide = false,
  sort = false,
  onSort,
  className,
  children,
  ...props
}: HeaderCellProps) => {
  const Arrow = sort ? ARROWS[sort] : ChevronsUpDown;
  return (
    <th
      scope="col"
      aria-sort={sort ? (sort === "asc" ? "ascending" : "descending") : undefined}
      className={cn(HEAD, columnClass({ main, numeric, wide }), className)}
      {...props}
    >
      {onSort ? (
        <button
          type="button"
          onClick={onSort}
          className="group/sort -mx-1 inline-flex items-center gap-1 rounded-sm px-1 hover:text-ink"
        >
          {children}
          <Arrow
            aria-hidden
            className={cn(
              "size-3.5",
              !sort &&
                "opacity-0 group-hover/sort:opacity-100 group-focus-visible/sort:opacity-100",
            )}
          />
        </button>
      ) : (
        children
      )}
    </th>
  );
};

export interface RowProps extends ComponentProps<"tr"> {
  selected?: boolean;
}
/** The whole row shows where the keyboard is, and what is pointed at when it has a `RowLink`. */
export const Row = ({ selected = false, className, ...props }: RowProps) => (
  <tr
    data-selected={selected || undefined}
    className={cn(
      // Room for what stays at the bottom, when the keyboard brings it in sight.
      "group/row relative scroll-mb-12 border-b border-line last:border-0 has-[a[data-row]]:hover:bg-primary/6",
      selected && "bg-primary/8",
      "has-focus-visible:bg-primary/12",
      className,
    )}
    {...props}
  />
);
export interface CellProps extends ComponentProps<"td">, Column {}
export const Cell = ({
  main = false,
  numeric = false,
  wide = false,
  className,
  children,
  ...props
}: CellProps) => (
  <td
    className={cn(columnClass({ main, numeric, wide }), "py-2.5 align-top", className)}
    {...props}
  >
    {main ? (
      children
    ) : (
      <div className={cn("w-max max-w-40 @3xl:max-w-64", numeric && "ms-auto")}>{children}</div>
    )}
  </td>
);

/** The row's own link, in its `main` cell: a click anywhere in the row follows it. */
export const RowLink = ({ render, className, ...props }: useRender.ComponentProps<"a">) =>
  useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        // @ts-expect-error -- `Row` looks for it
        "data-row": "",
        className: cn(
          "font-medium outline-none after:absolute after:inset-0 group-hover/row:text-primary",
          className,
        ),
      },
      props,
    ),
  });

/** What can be done with this row: a `Menu` or buttons, over the area of its link. */
export const ActionsCell = ({ children }: { children: ReactNode }) => (
  <td className={cn(PAD, "w-0 py-2.5 align-top")}>
    <span className="relative z-10 -my-1 flex justify-end gap-1">{children}</span>
  </td>
);
export const ActionsHeaderCell = ({ label = "Actions" }: { label?: string }) => (
  <th scope="col" className={cn(HEAD, PAD)}>
    <span className="sr-only">{label}</span>
  </th>
);

export interface SelectBoxProps {
  /** Which row it is for, or all on this page. */
  label: string;
  selected: boolean;
  /** Some of them are, for the one in the header. */
  some?: boolean;
  /** `range` with Shift: everything since the last one. */
  onSelectedChange: (selected: boolean, range: boolean) => void;
}
/** Its cell is all of it, so that a finger doesn't open the row instead. */
const SelectBox = ({ label, selected, some = false, onSelectedChange }: SelectBoxProps) => (
  <label className="relative z-10 -my-2.5 grid cursor-pointer place-items-center py-2.5 ps-3 pe-1.5 @2xl:ps-5 @2xl:pe-1">
    <span className="flex h-[1lh] items-center">
      <input
        type="checkbox"
        data-select=""
        aria-label={label}
        checked={selected}
        ref={(box) => {
          if (box) box.indeterminate = some && !selected;
        }}
        onChange={({ target, nativeEvent }) =>
          onSelectedChange(
            target.checked,
            nativeEvent instanceof MouseEvent && nativeEvent.shiftKey,
          )
        }
        className="size-4"
      />
    </span>
  </label>
);
export const SelectCell = (props: SelectBoxProps) => (
  <td className="w-0 p-0 py-2.5 align-top">
    <SelectBox {...props} />
  </td>
);
export const SelectHeaderCell = (props: SelectBoxProps) => (
  <th scope="col" className="h-10 w-0 border-b border-line bg-raised/60 p-0">
    <SelectBox {...props} />
  </th>
);
