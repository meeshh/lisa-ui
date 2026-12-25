import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn.tsx";
import { Fill } from "./field-group.tsx";

export interface PanelProps extends Omit<ComponentProps<"section">, "title"> {
  title?: ReactNode;
  /** Which heading the title is. */
  level?: 2 | 3 | 4;
  /** Beside the title. */
  actions?: ReactNode;
  /** For tables and lists, which run to the edges and are cut to its corners. */
  flush?: boolean;
  /** For a form, whose `FieldGroup` runs to the edges. Text and buttons go in a `FillPart`. */
  fill?: boolean;
}
/** What runs to the edges can follow its corners, such as with a ring: at the top the first part, below the last. */
const CORNERS =
  "[&>:first-child]:[--corner-top:calc(var(--radius-xl)-1px)] [&>:last-child]:[--corner:calc(var(--radius-xl)-1px)]";

/** One subject on the page. Never one in another. */
export const Panel = ({
  title,
  level = 2,
  actions,
  flush = false,
  fill = false,
  className,
  children,
  ...props
}: PanelProps) => {
  const Heading = `h${level}` as const;
  const toEdges = flush || fill;
  return (
    <section
      data-fill={fill || undefined}
      className={cn("panel min-w-0", toEdges && "overflow-clip", className)}
      {...props}
    >
      {title ? (
        <div
          className={cn(
            "flex min-h-12 flex-wrap items-center justify-between gap-2 px-5 pt-1",
            toEdges && "border-b border-line pb-1",
          )}
        >
          <Heading className="font-semibold">{title}</Heading>
          {actions}
        </div>
      ) : null}
      {fill ? (
        <Fill className="[--corner:calc(var(--radius-xl)-1px)]">{children}</Fill>
      ) : (
        <div
          className={
            flush ? cn("[--corner-top:0px] [--corner:0px]", CORNERS) : cn("p-5", title && "pt-2")
          }
        >
          {children}
        </div>
      )}
    </section>
  );
};
