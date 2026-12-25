import type { ReactNode } from "react";
import { cn } from "./cn.tsx";

export interface PageHeaderProps {
  /** Put a name that people typed in a `bdi`: a long one is cut on a narrow page. */
  title: ReactNode;
  /** Small behind the title and a dot, such as a number. A narrow page has no room for it. */
  after?: ReactNode;
  /** A link to where this came from. */
  back?: ReactNode;
  detail?: ReactNode;
  /** Where it stands, on the right before what can be done: a `Badge`. */
  badge?: ReactNode;
  /** What can be done: buttons, of which one is primary. */
  children?: ReactNode;
  className?: string;
}
/** Stays at the top of the page: where you are, how it stands, what you can do. */
export const PageHeader = ({
  title,
  after,
  back,
  detail,
  badge,
  children,
  className,
}: PageHeaderProps) => (
  // One line on a phone: the title gives way.
  <header
    className={cn(
      "sticky top-0 z-20 flex min-h-14 items-center gap-x-2 gap-y-2 border-b border-line bg-surface px-4 py-2 @xl:flex-wrap @xl:gap-x-4 @2xl:px-6",
      className,
    )}
  >
    <div className="flex min-w-0 flex-1 items-center gap-x-1 gap-y-0.5 @xl:basis-80 @xl:flex-wrap @xl:items-baseline @xl:gap-x-3">
      {back ? (
        <span className="-ms-2 shrink-0 text-soft @xl:ms-0 @xl:after:ms-3 @xl:after:content-['/']">
          {back}
        </span>
      ) : null}
      {/* A long title gets shorter, and stays on the line of the way back with its number. */}
      <div className={cn("flex min-w-0 items-baseline gap-x-2", detail ? null : "flex-1")}>
        <h1 className="max-w-full min-w-0 text-lg leading-7 font-semibold tracking-tight [&>bdi]:block [&>bdi]:truncate @xl:[&>bdi]:whitespace-normal">
          {title}
        </h1>
        {after ? (
          <p className="hidden shrink-0 text-[0.8em] text-soft @xl:block">
            <span aria-hidden className="me-2">
              ·
            </span>
            {after}
          </p>
        ) : null}
      </div>
      {detail ? (
        <div className="ms-1 min-w-0 shrink-[999] truncate text-soft @xl:ms-0 @xl:shrink">
          {detail}
        </div>
      ) : null}
    </div>
    {badge || children ? (
      <div className="flex shrink-0 items-center gap-1.5 @xl:shrink @xl:flex-wrap @xl:gap-2">
        {badge}
        {children}
      </div>
    ) : null}
  </header>
);
