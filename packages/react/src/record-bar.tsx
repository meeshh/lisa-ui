import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn.tsx";
import { Fill } from "./field-group.tsx";

export interface RecordBarProps extends ComponentProps<"section"> {
  /** What it is about, such as "About the offer". */
  "aria-label": string;
  /** While it can change: a `FieldGroup`. */
  fields?: ReactNode;
  /** A small line below it. */
  note?: ReactNode;
  /** Only where it is narrow and the `PageHeader` has no room for its `after`, such as a number. */
  after?: ReactNode;
  /** The next step, only where it is narrow, in words. */
  action?: ReactNode;
  /** Once it can't change any more: `RecordFact`s. */
  children?: ReactNode;
}
/** What goes for the whole page, such as a customer and a date, under its `PageHeader`. */
export const RecordBar = ({
  fields,
  note,
  after,
  action,
  className,
  children,
  ...props
}: RecordBarProps) => (
  <section className={cn("border-b border-line bg-surface", className)} {...props}>
    {/* The first field is level with the title above. */}
    {fields ? (
      <Fill className="[--cell:1rem] [--corner:0] @2xl:px-3 @2xl:[--cell:0.75rem]">{fields}</Fill>
    ) : null}
    {children || note || after || action ? (
      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)] gap-1.5 px-4 py-2.5 @2xl:px-6",
          fields && "border-t border-line py-2",
          // Then there is nothing in it that a wide page doesn't have in its header.
          !children && !note && "@xl:hidden",
        )}
      >
        {children ? (
          <dl className="grid gap-x-8 gap-y-1 @2xl:flex @2xl:flex-wrap">{children}</dl>
        ) : null}
        {after ? <p className="text-soft @xl:hidden">{after}</p> : null}
        {note ? <div className="text-soft">{note}</div> : null}
        {action ? <div className="mt-1 grid @xl:hidden">{action}</div> : null}
      </div>
    ) : null}
  </section>
);
export const RecordFact = ({ name, children }: { name: ReactNode; children: ReactNode }) => (
  <div className="flex min-w-0 gap-2">
    <dt className="w-24 shrink-0 text-soft @2xl:w-auto">{name}</dt>
    <dd className="min-w-0 break-words">{children}</dd>
  </div>
);
