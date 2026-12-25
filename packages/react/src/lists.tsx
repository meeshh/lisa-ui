import type { ReactNode } from "react";
import { cn } from "./cn.tsx";

/** What is known about something: `DescriptionItem`s in one to three columns. */
export const DescriptionList = ({ children }: { children: ReactNode }) => (
  <dl className="grid gap-x-8 gap-y-4 @lg:grid-cols-2 @4xl:grid-cols-3">{children}</dl>
);
export const DescriptionItem = ({ name, children }: { name: ReactNode; children: ReactNode }) => (
  <div className="min-w-0">
    <dt className="text-soft">{name}</dt>
    <dd className="break-words whitespace-pre-line">{children}</dd>
  </div>
);

/** Amounts under each other and what they come to: `SumItem`s. */
export const SumList = ({ children }: { children: ReactNode }) => (
  <dl className="grid gap-1">{children}</dl>
);
export interface SumItemProps {
  name: ReactNode;
  /** The percentage it comes from. They stand under each other. */
  rate?: ReactNode;
  /** What the others come to: larger, under a line. */
  total?: boolean;
  children: ReactNode;
}
export const SumItem = ({ name, rate, total = false, children }: SumItemProps) => (
  <div
    className={cn(
      "flex min-h-7 items-center justify-between gap-2",
      total && "mt-2 border-t border-line pt-3 font-semibold",
    )}
  >
    <dt className={cn("flex shrink-0 items-center", !total && "text-soft")}>
      <span className={rate ? "w-18" : undefined}>{name}</span>
      {rate}
    </dt>
    <dd className={cn("text-end tabular-nums", total && "text-xl tracking-tight")}>{children}</dd>
  </div>
);

/** What happened, the newest first: `ActivityItem`s. */
export const ActivityList = ({ children }: { children: ReactNode }) => (
  <ol className="grid gap-3">{children}</ol>
);
export interface ActivityItemProps {
  /** Behind it, after a dot. */
  detail?: ReactNode;
  /** Who and when. */
  under: ReactNode;
  children: ReactNode;
}
export const ActivityItem = ({ detail, under, children }: ActivityItemProps) => (
  <li>
    <p className="first-letter:uppercase">
      {children}
      {detail ? <span className="text-soft"> · {detail}</span> : null}
    </p>
    <p className="text-soft">{under}</p>
  </li>
);

/** Work that waits, in a `Panel` that is `flush`: `ItemRow`s. */
export const ItemList = ({ children }: { children: ReactNode }) => <ul>{children}</ul>;
export interface ItemRowProps {
  under?: ReactNode;
  /** A figure or date before what can be done. */
  side?: ReactNode;
  /** The step that finishes it. */
  action?: ReactNode;
  children: ReactNode;
}
/** What it is about first, what to do at the end. */
export const ItemRow = ({ under, side, action, children }: ItemRowProps) => (
  <li className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-5 py-2.5 last:border-0 @2xl:px-6">
    <div className="min-w-0 flex-1 basis-56">
      <p className="truncate">{children}</p>
      {under ? <p className="truncate text-soft">{under}</p> : null}
    </div>
    {side ? <span className="text-end text-soft tabular-nums">{side}</span> : null}
    {action ? <span className="flex gap-1">{action}</span> : null}
  </li>
);
